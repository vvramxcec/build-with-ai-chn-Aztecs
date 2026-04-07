var express = require("express");
var router = express.Router();
var hibase = require("../database/hireedb");
const twilio = require("twilio");
var otp = require('../connection/otp')

/* GET home page. */
var verifyotp =
{
  ph: null,
  otp: null
}

router.get("/", function (req, res, next) {
  if (req.session.hi) {
    res.render("./hirees/first-page", { hi: true, user: req.session.hi });
  }
  else {
    res.render("./hirees/first-page", { hi: true });
  }

});
router.get("/signup", (req, res) => {
  if (req.session.hiemailexist) {
    res.render("./hirees/signup-page", {
      emailexist: "This Email Address Already Exist!",
    });
    req.session.hiemailexist = false;
  }
  else if (req.session.hiaadharexist) {
    res.render("./hirees/signup-page", {
      aadharexist: "This Aadhar Number Already Exist!",
    });
    req.session.hiaadharexist = false;
  }
  else {
    res.render("./hirees/signup-page");
  }
});
router.post("/signup", async (req, res) => {
  try {
    let email = await hibase.Ckeck_whether_the_user_is_exist_or_NOt(req.body.email);
    if (email) {
      req.session.hiemailexist = true;
      res.redirect("/Hiree/signup");
    } else {
      let aadhar = await hibase.Check_Whether_The_AaDhar_is_EXIST_or_not(req.body);
      if (aadhar) {
        req.session.hiaadharexist = true;
        res.redirect("/Hiree/signup");
      } else {
        let id = await hibase.Do_signup(req.body);
        res.redirect("/Hiree/login");
        verifyotp.ph = req.body.ph;
        var image = req.files.image
        if (image) {
          await image.mv("public/hireeaadhar/" + id + ".jpg");
        }
      }
    }
  } catch (err) {
    console.log(err);
  }
});
router.get("/login", (req, res) => {
  if (req.session.hi) {
    res.redirect("/Hiree")
  }
  else {
    if (req.session.hiloginfail) {
      res.render("./hirees/login-page", { userhd: true, errorlogin: "Invalid Username or Password" });
      req.session.hiloginfail = false
    }
    else {
      res.render("./hirees/login-page");
    }
  }

});
router.post("/login", async (req, res) => {
  try {
    let state = await hibase.Do_login(req.body);
    if (state.status) {
      req.session.hi = state.user;
      req.session.hi.status = true;
      res.redirect("/Hiree")
    }
    else {
      req.session.hiloginfail = true
      res.redirect("/Hiree/login")
    }
  } catch (err) {
    console.log(err);
  }
})
router.get("/logout", (req, res) => {
  req.session.hi = null;
  res.redirect("/Hiree/login");
})
router.get("/otp", async (req, res) => {
  if (req.session.otp) {
    res.render("./hirees/otp-page", { otperr: "Incorrect OTP Number" });
    req.session.otp = false
  }
  else {
    try {
      let generatedOtp = await otp.Generate_Otp(verifyotp.ph);
      verifyotp.otp = generatedOtp;
      res.render('./hirees/otp-page', { userhd: true })
    } catch (err) { console.log(err); }
  }
})
router.post("/otp", (req, res) => {
  if (verifyotp.otp == req.body.otp) {
    res.redirect("/Hiree/login")
  }
  else {
    req.session.otp = true;
    res.redirect("/Hiree/otp");
  }
})
module.exports = router;
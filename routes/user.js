var express = require("express");
var router = express.Router();
var usebase = require("../database/userdb");
const twilio = require("twilio");
var otp = require('../connection/otp')
var objectId = require('mongodb').ObjectId

var total

var verfyuserlogin = (req, res, next) => {
  if (req.session.user) {
    next()
  }
  else {
    res.redirect('/login')
  }
}
/* GET home page. */
var verifyotp =
{
  ph: null,
  otp: null
}

router.get("/", async function (req, res, next) {
  if (req.session.user) {
    try {
      let notification = await usebase.is_Notificaton_available_or_not(req.session.user._id);
      console.log(notification);
      if (notification) {
        res.render("./users/first-page", { userhd: true, user: req.session.user, notify: true });
      }
      else {
        res.render("./users/first-page", { userhd: true, user: req.session.user });
      }
    } catch (err) { console.log(err); }
  }
  else {
    res.render("./users/first-page", { userhd: true });
  }

});
router.get("/signup", (req, res) => {
  if (req.session.emailexist) {
    res.render("./users/signup-page", {
      emailexist: "This Email Address Already Exist!",
    });
    req.session.emailexist = false;
  }
  else if (req.session.aadharexist) {
    res.render("./users/signup-page", {
      aadharexist: "This Aadhar Number Already Exist!",
    });
    req.session.aadharexist = false;
  }
  else {
    res.render("./users/signup-page");
  }
});
router.post("/signup", async (req, res) => {
  try {
    let email = await usebase.Ckeck_whether_the_user_is_exist_or_NOt(req.body.email);
    if (email) {
      req.session.emailexist = true;
      res.redirect("/signup");
    } else {
      let aadhar = await usebase.Check_Whether_The_AaDhar_is_EXIST_or_not(req.body);
      if (aadhar) {
        req.session.aadharexist = true;
        res.redirect("/signup");
      }
      else {
        let id = await usebase.Do_signup(req.body);
        res.redirect("/login");
        verifyotp.ph = req.body.ph;
        var image = req.files.image
        if (image) {
          await image.mv("public/useraadhar/" + id + ".jpg");
        }
      }
    }
  } catch (err) { console.log(err); }
});
router.get("/login", (req, res) => {
  if (req.session.user) {
    res.redirect("/")
  }
  else {
    if (req.session.loginfail) {
      res.render("./users/login-page", { errorlogin: "Invalid Username or Password" });
      req.session.loginfail = false
    }
    else {
      res.render("./users/login-page");
    }
  }

});
router.post("/login", async (req, res) => {
  try {
    let state = await usebase.Do_login(req.body);
    if (state.status) {
      req.session.user = state.user;
      req.session.user.status = true;
      console.log(req.session.user);
      res.redirect("/")
    }
    else {
      req.session.loginfail = true
      res.redirect("/login")
    }
  } catch (err) { console.log(err); }
})
router.get("/logout", (req, res) => {
  req.session.user = null;
  res.redirect("/login");
})
router.get("/otp", async (req, res) => {
  if (req.session.otp) {
    res.render("./users/otp-page", { otperr: "Incorrect OTP Number" });
    req.session.otp = false
  }
  else {
    console.log(verifyotp);
    try {
      let genOtp = await otp.Generate_Otp(verifyotp.ph);
      verifyotp.otp = genOtp;
      res.render('./users/otp-page', { userhd: true })
    } catch (err) { console.log(err); }
  }
})
router.post("/otp", (req, res) => {
  if (verifyotp.otp == req.body.otp) {
    res.redirect("/login")
  }
  else {
    req.session.otp = true;
    res.redirect("/otp");
  }
})
router.get("/reqcontract", verfyuserlogin, async (req, res) => {
  console.log(req.session.user._id, req.query.wktype);
  try {
    let reqexist = await usebase.Check_Whethet_the_Contract_already_commited_or_Not(req.session.user._id, req.query.wktype);
    console.log(reqexist);
    if (reqexist) {
      let accepted = await usebase.Check_whether_The_admin_accepted_ThatRequest_OR_NoT(req.session.user._id, reqexist._id);
      let isfull = await usebase.Check_whether_The_Recrutment_process_Done_or_NOt(req.session.user._id, req.query.wktype);
      if (isfull) {
        res.render('./users/contract-page', { userhd: true, user: req.session.user, reqexist, isfull })
      }
      else {
        if (accepted) {
          res.render('./users/contract-page', { userhd: true, user: req.session.user, reqexist, accepted })
        }
        else {
          res.render('./users/contract-page', { userhd: true, user: req.session.user, reqexist })
        }
      }
    }
    else {
      res.render('./users/contract-page', { userhd: true, user: req.session.user })
    }
  } catch (err) { console.log(err); }
})
router.post("/reqcontract", verfyuserlogin, async (req, res) => {
  req.body.userid = objectId(req.session.user._id);
  req.body.wktype = req.query.wktype;
  req.body.ctaccept = false
  req.body.empno = Number(req.body.empno);
  req.body.salary = Number(req.body.salary);
  req.body.isfull = false
  req.body.pay = false;
  req.body.isreqpay = false;
  req.body.time1 = true;
  req.body.time2 = false;
  req.body.replywk = true;
  req.body.firstwrkmsg = true;
  try {
    await usebase.User_Contract_info_FOR_acceptecnce(req.body);
    res.redirect('/reqcontract')
  } catch (err) { console.log(err); }
})
router.get('/notification', verfyuserlogin, async (req, res) => {
  try {
    let nots = await usebase.Get_all_Notifications(req.session.user._id);
    await usebase.Turn_off_notification_whe_user_already_viwed(req.session.user._id);
    if (nots[0]) {
      console.log(nots);
      if (nots[0].payed) {
        res.render('./users/notification-page', { userhd: true, user: req.session.user, nots, pay: nots[0] })
      }
      else {
        res.render('./users/notification-page', { userhd: true, user: req.session.user, nots })
      }
    }
    else {
      res.render('./users/notification-page', { userhd: true, user: req.session.user })
    }
  } catch (err) { console.log(err); }
})
router.get('/payform', verfyuserlogin, async (req, res) => {
  try {
    let info = await usebase.Get_information_For_Payment_Form(req.session.user._id, req.query.wkid);
    console.log(info);
    let userinfo = await usebase.Get_user_information_for_paymebt(req.session.user._id);
    console.log(userinfo);
    const startDate = new Date(info.sdate);
    const endDate = new Date(info.edate);
    const differenceMs = endDate - startDate;

    const daysDifference = Math.floor(differenceMs / (1000 * 60 * 60 * 24)) + 1;
    var total_amount = daysDifference * info.empno * info.salary
    console.log(total_amount);
    total = total_amount
    res.render('./users/payment-form', { userhd: true, user: req.session.user, info, total: total_amount, userinfo })
  } catch (err) { console.log(err); }
})
router.get('/wrkinfo', verfyuserlogin, async (req, res) => {
  try {
    let info = await usebase.Get_Worke_AND_Worker_Details(req.session.user._id);
    var state = []
    var wkinfo = {}
    if (info[0]) {
      console.log("Hello", info)
      for (let i = 0; i < info[0].wkinfo.empno; i++) {
        state.push(info[i].workerinfo)
        wkinfo = info[i].wkinfo
      }
      res.render('./users/wrk-info', { userhd: true, user: req.session.user, state, wkinfo })
    }
    else {
      res.render('./users/wrk-info', { userhd: true, user: req.session.user })
    }
  } catch (err) { console.log(err); }
})
router.post('/payment', async (req, res) => {
  try {
    let response = await usebase.generateRazorpay(req.body.wkid, total);
    res.json(response)
  } catch (err) { console.log(err); res.status(500).json({ error: err }); }
})
router.post('/verfy-pay', async (req, res) => {
  console.log("findWork ID", req.body);
  try {
    await usebase.verify_Payment(req.body);
    await usebase.Change_state_of_pay_object_AFteR_Payment(req.body['order[receipt]'], req.session.user._id);
    await usebase.Change_state_of_payedobject_in_users_notify(req.session.user._id, req.body['order[receipt]']);
    res.json({ status: true })
  } catch (e) {
    res.json({ status: 'Payment Failed' })
  }
})
router.get('/afterplaced', (req, res) => {
  res.render('./users/success-page', { userhd: true, user: req.session.user })
})
router.get('/about', (req, res) => {
  res.render('./users/about-page', { userhd: true, user: req.session.user })
})
router.get('/deverr', verfyuserlogin, (req, res) => {
  res.render('./users/dev-err', { userhd: true, user: req.session.user })
})

const { GoogleGenerativeAI } = require("@google/generative-ai");

router.post('/ai-suggest', async (req, res) => {
  try {
    const genAI = new GoogleGenerativeAI("AIzaSyCQquDLd6ApW1AoLl6L0uaAh3kbzKvBIAY");
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const { sname, district, empno, salary, stime, entim, sdate, edate } = req.body;

    const prompt = `You are an AI assistant for a local part-time job portal in Kerala. A user wants to hire workers with the following details:
Shop/Job Name: ${sname || 'Basic Job'}
District: ${district || 'Kerala'}
Workers Needed: ${empno || 1}
Salary Offered: ₹${salary}/head
Time: ${stime || '9 AM'} to ${entim || '5 PM'}
Dates: ${sdate || '1 Day'} to ${edate || ''}

Please predict if the user will successfully get workers with this current salary offering. If the salary is too low for the current market rate, strongly suggest a competitive salary increase to attract workers. Keep the response concise, professional, and directly address the user in max 3 sentences.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    res.json({ success: true, suggestion: responseText });
  } catch (error) {
    console.error("AI Generative Error:", error);
    res.status(500).json({ success: false, error: "Failed to generate AI suggestion. Please try again." });
  }
});

router.post("/review-worker", verfyuserlogin, async (req, res) => {
  try {
    const { workerid, wkid, rating, review } = req.body;
    const { GoogleGenerativeAI } = require("@google/generative-ai");
    const genAI = new GoogleGenerativeAI("AIzaSyCQquDLd6ApW1AoLl6L0uaAh3kbzKvBIAY");
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `A user gave a worker a ${rating}/5 star rating and the following review: "${review}". 
Generate a brief, highly encouraging notification message addressed to the worker. Summarize what they did well and provide professional insights on areas they should improve based on the review. Keep it under 3 sentences. Do not use markdown.`;

    const result = await model.generateContent(prompt);
    const aiMessage = result.response.text().trim();

    await usebase.Save_AI_Worker_Review_Notification(workerid, wkid, aiMessage);
    res.json({ success: true, message: "Review successfully submitted!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to submit review" });
  }
});

router.post('/ai-scan-doc', async (req, res) => {
  try {
    if (!req.files || !req.files.document) {
      return res.status(400).json({ success: false, error: "No document uploaded" });
    }

    const doc = req.files.document;
    const genAI = new GoogleGenerativeAI("AIzaSyCQquDLd6ApW1AoLl6L0uaAh3kbzKvBIAY");
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    let mimeType = doc.mimetype;
    // Fallbacks since gemini accepts these specifically
    if (mimeType !== 'application/pdf' && mimeType !== 'text/plain') {
      mimeType = 'text/plain';
    }

    const inlineData = {
      data: doc.data.toString("base64"),
      mimeType: mimeType
    };

    const prompt = "Analyze the provided job description document. Extract the required job skills and qualifications. Return strictly a comma-separated list of the key skills required. Do not include extra text, bullets, or explanations. If no skills are found, return 'General Helper'.";

    const result = await model.generateContent([prompt, { inlineData }]);
    const skills = result.response.text().trim();

    res.json({ success: true, skills });
  } catch (error) {
    console.error("AI Scan Error:", error);
    res.status(500).json({ success: false, error: "Failed to securely parse the document." });
  }
});

module.exports = router;
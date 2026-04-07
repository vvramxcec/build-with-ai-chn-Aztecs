var express = require("express");
var router = express.Router();
var wrkbase = require("../database/workersdb");
const twilio = require("twilio");
var otp = require("../connection/otp");
var subadmindb = require("../database/subadmin");

/* GET home page. */
var wkverifyotp = {
  ph: null,
  otp: null,
};

var verifyworker = (req, res, next) => {
  if (req.session.wrker) {
    next();
  } else {
    res.redirect("/worker/login");
  }
};

router.get("/", async function (req, res, next) {
  if (req.session.wrker) {
    try {
      let info = await wrkbase.Check_whether_a_new_notification_Appear_Or_not(req.session.wrker._id);
      if (info) {
        if (info.notview) {
          res.render("./workers/first-page", {
            wk: true,
            user: req.session.wrker,
            notview: true,
          });
        } else {
          res.render("./workers/first-page", {
            wk: true,
            user: req.session.wrker,
          });
        }
      } else {
        console.log("hiiii");

        res.render("./workers/first-page", {
          wk: true,
          user: req.session.wrker,
        });
      }
    } catch (err) { console.log(err); }
  } else {
    res.render("./workers/first-page", { wk: true });
  }
});
router.get("/signup", (req, res) => {
  if (req.session.wkemailexist) {
    res.render("./workers/signup-page", {
      emailexist: "This Email Address Already Exist!",
    });
    req.session.wkemailexist = false;
  } else if (req.session.wkaadharexist) {
    res.render("./workers/signup-page", {
      aadharexist: "This Aadhar Number Already Exist!",
    });
    req.session.wkaadharexist = false;
  } else {
    res.render("./workers/signup-page");
  }
});
router.post("/signup", async (req, res) => {
  //console.log(req.body);
  try {
    let email = await wrkbase.Ckeck_whether_the_user_is_exist_or_NOt(req.body.email);
    if (email) {
      req.session.wkemailexist = true;
      res.redirect("/worker/signup");
    } else {
      let aadhar = await wrkbase.Check_Whether_The_AaDhar_is_EXIST_or_not(req.body);
      if (aadhar) {
        req.session.wkaadharexist = true;
        res.redirect("/worker/signup");
      } else {
        let id = await wrkbase.Do_signup(req.body);
        res.redirect("/worker/login");
        wkverifyotp.ph = req.body.ph;
        var image = req.files.image;
        req.body.proof = false;
        if (image) {
          await image.mv("public/wkaadhar/" + id + ".jpg");
        }
        var proof = req.files.proof;
        if (proof) {
          req.body.proof = true;
          await proof.mv("public/workers-proof/" + id + ".jpg");
        }
      }
    }
  } catch (err) { console.log(err); }
});
router.get("/login", (req, res) => {
  if (req.session.wrker) {
    res.redirect("/worker/");
  } else {
    if (req.session.wkloginfail) {
      res.render("./workers/login-page", {
        errorlogin: "Invalid Username or Password",
      });
      req.session.wkloginfail = false;
    } else {
      res.render("./workers/login-page");
    }
  }
});
router.post("/login", async (req, res) => {
  try {
    let state = await wrkbase.Do_login(req.body);
    if (state.status) {
      req.session.wrker = state.user;
      req.session.wrker.status = true;
      console.log(req.session.wrker);
      res.redirect("/worker/");
    } else {
      req.session.wkloginfail = true;
      res.redirect("/worker/login");
    }
  } catch (err) { console.log(err); }
});
router.get("/logout", (req, res) => {
  req.session.wrker = null;
  res.redirect("/worker/login"); // Fixed double slash, although it was there before
});
router.get("/otp", async (req, res) => {
  if (req.session.wkotp) {
    res.render("./workers/otp-page", { otperr: "Incorrect OTP Number" });
    req.session.wkotp = false;
  } else {
    try {
      let generatedOtp = await otp.Generate_Otp(wkverifyotp.ph);
      wkverifyotp.otp = generatedOtp;
      res.render("./workers/otp-page", { wk: true });
    } catch (err) { console.log(err); }
  }
});
router.post("/otp", (req, res) => {
  if (wkverifyotp.otp == req.body.otp) {
    res.redirect("/worker/login");
  } else {
    req.session.wkotp = true;
    res.redirect("/worker/otp");
  }
});
router.get("/applayjob", verifyworker, async (req, res) => {
  try {
    let jobs = await wrkbase.View_available_Jobs();
    res.render("./workers/jobs-page", { wk: true, user: req.session.wrker, jobs, });
  } catch (err) { console.log(err); }
});
router.post("/applayjob", verifyworker, async (req, res) => {
  var dateArray = null;
  console.log("Date", req.body);
  if (req.body.date == 'no') {
    dateArray = null;
  } else {
    const preferredDates = req.body.preferredDates;
    dateArray = preferredDates.split(", ").map((date) => date);
  }

  try {
    let obj = await wrkbase.Get_No_of_emplee_User_Want_For_compairing_with_noOf_worker_dayBy_Day(req.query.userid, req.query.wkid);

    // --- AI SKILL MATCHING GATEWAY ---
    let workerSkills = req.session.wrker.skills || "No professional skills listed";
    let jobSkills = obj.skills || "General Helper";

    const { GoogleGenerativeAI } = require("@google/generative-ai");
    const genAI = new GoogleGenerativeAI("AIzaSyCQquDLd6ApW1AoLl6L0uaAh3kbzKvBIAY");
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `A worker has these skills: "${workerSkills}". They are applying for a job requiring these skills: "${jobSkills}". Evaluate the skill match. 
If they match at least 75% of the requested skills, consider them qualified ("qualified": true).
Reply strictly in JSON format without markdown blocks:
{
  "qualified": true/false,
  "reason": "If qualified, provide a brief AI insight stating their match percentage and a warning about what minor skills they might lack but were accepted anyway. If NOT qualified, explicitly list the exact skills they are lacking in order to apply for the job."
}`;

    let aiInsight = "";

    try {
      const result = await model.generateContent(prompt);
      let parsed = JSON.parse(result.response.text().replace(/```json/g, '').replace(/```/g, '').trim());

      if (parsed.qualified === false) {
        let jobs = await wrkbase.View_available_Jobs();
        return res.render("./workers/jobs-page", { wk: true, user: req.session.wrker, jobs, mismatchError: parsed.reason });
      } else {
        aiInsight = parsed.reason;
      }
    } catch (aiError) {
      console.error("AI Skill Match Error:", aiError);
    }
    // ---------------------------------

    let objs = await wrkbase.Check_whether_The_No_of_worker_already_full_in_a_referd_date_or_not(dateArray, obj.empno, req.query.userid, req.query.wkid);

    if (objs.isfull) {
      let jobs = await wrkbase.View_available_Jobs();
      res.render("./workers/jobs-page", { wk: true, user: req.session.wrker, state: objs.state, jobs, aiInsight });
    } else {
      let fill = await wrkbase.Evaluvate_The_Worker_Count_CompairWithDate_andCount(req.query.userid, req.query.wkid);
      await wrkbase.Assign_Worker_to_Their_Redy_To_join(req.query.wkid, req.query.userid, req.session.wrker._id, dateArray);
      let jobs = await wrkbase.View_available_Jobs();

      let fullornot = await wrkbase.Get_lates_isfull_OBJECT_for_worker_message(req.query.userid, req.query.wkid);
      if (fullornot) {
        var infoState = await wrkbase.Get_state_off_first_message_to_worker(req.query.userid, req.query.wkid);
        if (infoState) {
          let info = await wrkbase.GetWorKers_FOR_first_Message_To_first_no_OF_workers(req.query.userid, req.query.wkid);
          var no_day = info[0].workerinfo.empno;
          await wrkbase.Re_Arrange_workers_According_assending_order_of_the_date(req.query.userid, req.query.wkid);
          for (let i = 0; i < no_day; i++) {
            await subadmindb.Work_alert_message_To_Worker(info[i].workers.workerid, info[i].wkid, info[i].workerinfo.stime, info[i].workerinfo.entim);
          }
          await wrkbase.Update_state_off_first_message_to_worker(obj.userid, obj._id);
          res.render("./workers/jobs-page", { wk: true, user: req.session.wrker, jobs, fill, aiInsight });
        } else {
          res.render("./workers/jobs-page", { wk: true, user: req.session.wrker, jobs, fill, aiInsight });
        }
      } else {
        if (infoState) {
          res.render("./workers/jobs-page", { wk: true, user: req.session.wrker, jobs, fill, already: "Your Already In", aiInsight });
        } else {
          res.render("./workers/jobs-page", { wk: true, user: req.session.wrker, jobs, fill, succ: "Request Successfully Commited", aiInsight });
        }
      }
    }
  } catch (err) { console.log(err); }
});

router.get("/notification", verifyworker, async (req, res) => {
  try {
    await wrkbase.If_worker_view_WrkMessage_change_object(req.session.wrker._id);
    let info = await wrkbase.view_Work_notification_Befor_work_starting_to_each_selected_workers(req.session.wrker._id);
    res.render("./workers/work-notification", {
      wk: true,
      user: req.session.wrker,
      info,
    });
  } catch (err) { console.log(err); }
});
router.post("/testing", verifyworker, async (req, res) => {
  try {
    let number = await wrkbase.Get_No_of_emplee_User_Want_For_compairing_with_noOf_worker_dayBy_Day(req.query.userid, req.query.wkid);
    let objs = await wrkbase.Check_whether_The_No_of_worker_already_full_in_a_referd_date_or_not(req.body.datrarray, number, req.query.userid, req.query.wkid);
    if (objs.isfull) {
    } else {
    }
  } catch (err) { console.log(err); }
});
router.get('/undertest', async (req, res) => {
  try {
    let resc = await wrkbase.Re_Arrange_workers_According_assending_order_of_the_date('65b27285468dd11f8c84fd81', '662d6c6fdc0c02309fe5da81');
    console.log(resc);
    res.send("Tested");
  } catch (err) { console.log(err); }
})

module.exports = router;

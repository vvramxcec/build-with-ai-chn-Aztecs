var express = require('express');
var router = express.Router();
var subadmindb = require('../database/subadmin')
var objectId = require('mongodb').ObjectId

var verfysubadmin = (req, res, next) => {
    if (req.session.subadmin) {
        next()
    }
    else {
        res.redirect("/subadmin/login")
    }
}
/* GET users listing. */
router.get('/', verfysubadmin, function (req, res, next) {
    res.render('./subadmin/first-page', { suba: true, user: req.session.subadmin })
});
router.get("/login", (req, res) => {
    if (req.session.subadminfaild) {
        res.render("./subadmin/login-page", { errorlogin: "Invalid Username or Password" });
        req.session.subadminfaild = false
    }
    else {
        res.render("./subadmin/login-page")
    }

})
router.post("/login", async (req, res) => {
    try {
        let state = await subadmindb.Do_Admin_Login(req.body);
        if (state.status) {
            req.session.subadmin = state.user
            res.redirect("/subadmin")
        }
        else {
            req.session.subadminfaild = true;
            res.redirect("/subadmin/login")
        }
    } catch (err) { console.log(err); }
})
router.get("/logout", (req, res) => {
    req.session.subadmin = null;
    res.redirect("/subadmin/login")
})
router.get('/acceptworkers', verfysubadmin, async (req, res) => {
    try {
        let users = await subadmindb.Shoew_Worker_Users_AND_accept_OR_reJect(req.session.subadmin.district);
        res.render('./subadmin/accept-workers', { suba: true, user: req.session.subadmin, users })
    } catch (err) { console.log(err); }
})
router.post("/acceptworkers", async (req, res) => {
    req.body.wkid = objectId(req.query.id);
    try {
        await subadmindb.Accept_Workers_signup(req.body);
        await subadmindb.Remove_accepted_Workers_FROM_teMp(req.query.id);
        res.redirect("/subadmin/acceptworkers");
    } catch (err) { console.log(err); }
})
router.get("/removeacceptwk", async (req, res) => {
    try {
        await subadmindb.Remove_accepted_Workers_FROM_teMp(objectId(req.query.id));
        res.redirect("/subadmin/acceptworkers")
    } catch (err) { console.log(err); }
})
router.get("/acceptcontractrequest", async (req, res) => {
    console.log("Called");
    try {
        let ctr = await subadmindb.List_Number_OF_contract_Reqyest_from_USeRs(req.session.subadmin.district);
        res.render('./subadmin/user-contractreq', { suba: true, user: req.session.subadmin, ctr })
    } catch (err) { console.log(err); }
})
router.get("/recruitment", async (req, res) => {
    try {
        await subadmindb.Accept_user_Jobequest_AND_Notify_WorkerS(req.query.jobid, req.query.userid);
        await subadmindb.If_SUB_admin_accept_job_Contractrequest_Notify_Is_accept(req.query.jobid, req.query.userid);
        res.redirect("/subadmin/acceptcontractrequest");
    } catch (err) { console.log(err); }
})
router.get('/reversewrker', async (req, res) => {
    console.log(req.query.id);
    try {
        let obj = await subadmindb.Get_Time_state_expire_Or_not(req.query.timeid);
        await subadmindb.Reverse_the_current_active_Workers(req.query.id, obj.empno);
        await subadmindb.Change_state_of_time_object(req.query.timeid);
        res.redirect(`/subadmin/activewrkers?wkid=${req.query.timeid}&userid=${req.query.uid}`)
    } catch (err) { console.log(err); }
})
router.get('/activeworks', async (req, res) => {
    try {
        let wrk = await subadmindb.View_Current_Running_Works_and_user();
        res.render('./subadmin/active-works', { suba: true, user: req.session.subadmin, wrk })
    } catch (err) { console.log(err); }
})
router.get("/activewrkers", async (req, res) => {
    console.log("querry", req.query);
    try {
        let wrks = await subadmindb.Get_WorkS_and_Today_Worker_Details(req.query.userid, req.query.wkid);
        var date = require('../connection/date')

        const wrk = wrks.slice(0, parseInt(wrks[0].wkinfo.empno));
        console.log("Zerooo", wrk[0]);
        var today = new Date()
        function getISTDate() {
            const today = new Date();

            const istOffset = 5.5 * 60 * 60 * 1000;
            const istDate = new Date(today.getTime() + istOffset);

            const year = istDate.getFullYear();
            const month = String(istDate.getMonth() + 1).padStart(2, '0');
            const day = String(istDate.getDate()).padStart(2, '0');

            return `${year}-${month}-${day}`;
        }

        console.log(getISTDate());
        console.log("To Data Date", today);

        try {
            let contractdate = await date.date_Between_StartAnd_End(wrk[0].wkinfo.sdate, wrk[0].wkinfo.edate, getISTDate());
            res.render('./subadmin/activework-moreinfo', { suba: true, user: req.session.subadmin, wrk, rev: wrk[0], datebetween: contractdate })
        } catch (contractdate) {
            if (contractdate) {
                res.render('./subadmin/activework-moreinfo', { suba: true, user: req.session.subadmin, wrk, rev: wrk[0], datealreadyend: contractdate })
            }
            else {
                res.render('./subadmin/activework-moreinfo', { suba: true, user: req.session.subadmin, wrk, rev: wrk[0], datenotreached: true })
            }
        }
    } catch (err) { console.log(err); }
})
router.get("/reqpay", async (req, res) => {
    console.log(req.query.userid, req.query.wkid);
    try {
        await subadmindb.PayMent_request_TO_User_Message(req.query.userid, req.query.wkid);
        await subadmindb.Blurr_Payment_request_After_admin_requesting(req.query.userid, req.query.wkid);
        await subadmindb.Enable_Notification_ICON_PaymenT_request_BY_sub_admiN(req.query.userid, req.query.wkid);
        res.redirect('/subadmin/activeworks')
    } catch (err) { console.log(err); }
})
router.get("/changetimestate", async (req, res) => {
    try {
        await subadmindb.Change_Time_status_For_Both_Time_End_andTimeRunning(req.query.id);
        res.redirect(`/subadmin/activewrkers?wkid=${req.query.id}&userid=${req.query.uid}`)
    } catch (err) { console.log(err); }
})
router.get('/workalert', async (req, res) => {
    try {
        let info = await subadmindb.Preveous_day_Work_alert_To_Workers(req.query.uid, req.query.wkid);
        await subadmindb.Set_Workers_messagedORnot_Object_Tofalse(req.query.wkid);
        var no_day = info[0].workerinfo.empno
        await subadmindb.Remove_ExistingWorker_Notification(info[0].wkid);
        for (let i = 0; i < no_day; i++) {
            await subadmindb.Work_alert_message_To_Workerss(info[i].workers.workerid, info[i].wkid, info[i].workerinfo.stime, info[i].workerinfo.entim);
        }
        res.redirect(`/subadmin/activewrkers?wkid=${req.query.wkid}&userid=${req.query.uid}`)
    } catch (err) { console.log(err); }
})

module.exports = router;

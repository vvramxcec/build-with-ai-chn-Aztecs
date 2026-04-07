var express = require('express');
var router = express.Router();
var admindb = require('../database/admindb')
var objectId = require('mongodb').ObjectId

var verfyadmin = (req, res, next) => {
    if (req.session.admin) {
        next()
    }
    else {
        res.redirect("/admin/login")
    }
}
/* GET users listing. */
router.get('/', verfyadmin, function (req, res, next) {
    res.render('./admin/first-page', { admin: true, user: req.session.admin })
});
router.get("/login", (req, res) => {
    if (req.session.adminfaild) {
        res.render("./admin/login-page", { errorlogin: "Invalid Username or Password" });
        req.session.adminfaild = false
    }
    else {
        res.render("./admin/login-page")
    }

})
router.post("/login", async (req, res) => {
    console.log("admin");
    try {
        await admindb.Do_Admin_Login(req.body);
        req.session.admin = "admin";
        res.redirect("/admin");
    } catch (error) {
        req.session.adminfaild = true;
        res.redirect("/admin/login");
    }
})
router.get("/logout", (req, res) => {
    req.session.admin = null;
    res.redirect("/admin/login")
})
// router.get('/acceptuser',(req,res)=>
// {
//      admindb.Shoe_Normal_Users_AND_accept_OR_reJect().then((users)=>
//      {
//          res.render('./admin/normal-users',{admin:true,users})
//      })
// })
// router.post("/acceptuser",(req,res)=>
// {
//    req.body.userid = objectId(req.query.id);
//    admindb.Accept_user_signup(req.body).then((data)=>
//    {
//        admindb.Remove_accepted_user_FROM_teMp(req.query.id).then((resc)=>
//        {
//          res.redirect("/admin/acceptuser")
//        })
//    })
// })
// router.get("/removeaccept",(req,res)=>
// {
//    admindb.Remove_accepted_user_FROM_teMp(objectId(req.query.id)).then((resc)=>
//    {
//     res.redirect("/admin/acceptuser")
//    })
// })
router.get('/acceptworkers', async (req, res) => {
    try {
        let users = await admindb.Shoew_Worker_Users_AND_accept_OR_reJect();
        res.render('./admin/accept-workers', { admin: true, users })
    } catch (e) { console.log(e); }
})
router.post("/acceptworkers", async (req, res) => {
    req.body.wkid = objectId(req.query.id);
    try {
        await admindb.Accept_Workers_signup(req.body);
        await admindb.Remove_accepted_Workers_FROM_teMp(req.query.id);
        res.redirect("/admin/acceptworkers")
    } catch (e) { console.log(e); }
})
router.get("/removeacceptwk", async (req, res) => {
    try {
        await admindb.Remove_accepted_Workers_FROM_teMp(objectId(req.query.id));
        res.redirect("/admin/acceptworkers")
    } catch (e) { console.log(e); }
})
router.get('/accepthiree', async (req, res) => {
    try {
        let users = await admindb.Shoew_Hiree_Users_AND_accept_OR_reJect();
        res.render('./admin/accept-hiree', { admin: true, users })
    } catch (e) { console.log(e); }
})
router.post("/accepthiree", async (req, res) => {
    req.body.hireeid = objectId(req.query.id);
    try {
        await admindb.Accept_Hirees_signup(req.body);
        await admindb.Remove_accepted_Hirees_FROM_teMp(req.query.id);
        res.redirect("/admin/accepthiree")
    } catch (e) { console.log(e); }
})
router.get("/removeaccepthi", async (req, res) => {
    try {
        await admindb.Remove_accepted_Hirees_FROM_teMp(objectId(req.query.id));
        res.redirect("/admin/accepthiree")
    } catch (e) { console.log(e); }
})
module.exports = router;

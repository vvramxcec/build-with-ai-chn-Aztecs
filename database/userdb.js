var db = require('../connection/connect')
var consts = require('../connection/consts')
var bcrypt = require('bcryptjs')
var objecTId = require('mongodb').ObjectId
var Razorpay = require('razorpay')
var instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

module.exports =
{
    Do_signup: async (info) => {
        info.password = await bcrypt.hash(info.password, 10);
        let data = await db.get().collection(consts.userbase).insertOne(info);
        return data.ops[0]._id;
    },
    Ckeck_whether_the_user_is_exist_or_NOt: async (email) => {
        return await db.get().collection(consts.userbase).findOne({ email: email });
    },
    Check_Whether_The_AaDhar_is_EXIST_or_not: async (info) => {
        return await db.get().collection(consts.userbase).findOne({ aadhar: info.aadhar });
    },
    Do_login: async (info) => {
        var state =
        {
            user: null,
            status: false
        }
        let data = await db.get().collection(consts.userbase).findOne({ email: info.email });
        if (data) {
            let isexist = await bcrypt.compare(info.password, data.password);
            if (isexist) {
                state.user = data;
                state.status = true
                console.log("Login success");
                return state;
            }
            else {
                console.log("Login Faild");
                return { state: false };
            }
        }
        else {
            console.log("Login Faild");
            return { state: false };
        }
    },
    User_Contract_info_FOR_acceptecnce: async (info) => {
        return await db.get().collection(consts.userContractdb).insertOne(info);
    },
    Check_Whethet_the_Contract_already_commited_or_Not: async (userid, wktype) => {
        return await db.get().collection(consts.userContractdb).findOne({ userid: objecTId(userid), wktype: wktype });
    },
    Check_whether_The_admin_accepted_ThatRequest_OR_NoT: async (userid, wkid) => {
        return await db.get().collection(consts.userContractdb).findOne({ userid: objecTId(userid), _id: objecTId(wkid), ctaccept: true });
    },
    Get_all_Notifications: async (userid) => {
        var notifications = await db.get().collection(consts.messagedb).aggregate(
            [
                {
                    $match:
                    {
                        userid: objecTId(userid)
                    }
                },
                {
                    $unwind: "$info"
                }
            ]
        ).toArray();
        console.log(notifications);
        return notifications;
    },
    is_Notificaton_available_or_not: async (userid) => {
        let resc = await db.get().collection(consts.messagedb).findOne({ userid: objecTId(userid), viewed: false });
        if (resc) {
            return true;
        }
        else {
            return false;
        }
    },
    Turn_off_notification_whe_user_already_viwed: async (userid) => {
        await db.get().collection(consts.messagedb).updateOne({ userid: objecTId(userid) },
            {
                $set:
                {
                    viewed: true
                }
            });
    },
    Get_information_For_Payment_Form: async (userid, wkid) => {
        return await db.get().collection(consts.userContractdb).findOne({ userid: objecTId(userid), _id: objecTId(wkid) });
    },
    Get_Worke_AND_Worker_Details: async (userid) => {
        var info = await db.get().collection(consts.assignjob).aggregate([
            {
                $match:
                {
                    userid: objecTId(userid)
                }
            },
            {

                $unwind: "$workers"

            },
            {
                $lookup: {
                    from: consts.userContractdb,
                    localField: "wkid",
                    foreignField: "_id",
                    as: "wkinfo",
                },
            },
            {
                $project: {
                    userid: 1,
                    workers: 1,
                    workerid: "$workers.workerid",
                    wkinfo: {
                        $arrayElemAt: ["$wkinfo", 0],
                    },
                },
            },
            {
                $lookup:
                {
                    from: consts.workerbase,
                    localField: "workerid",
                    foreignField: "_id",
                    as: "workerinfo"
                }
            },
            {
                $project: {
                    userid: 1,
                    workers: 1,
                    wkinfo: 1,
                    workerinfo:
                    {
                        $arrayElemAt: ["$workerinfo", 0],
                    }

                },
            },
        ]).toArray();
        return info;
    },
    Check_whether_The_Recrutment_process_Done_or_NOt: async (userid, wktype) => {
        let info = await db.get().collection(consts.userContractdb).findOne({ userid: objecTId(userid), wktype: wktype });
        if (info && info.isfull) {
            return true;
        }
        else {
            return false;
        }
    },
    Get_user_information_for_paymebt: async (userid) => {
        return await db.get().collection(consts.userbase).findOne({ _id: objecTId(userid) });
    },
    generateRazorpay: async (orderId, total) => {
        return new Promise((resolve, reject) => {
            var options = {
                amount: total * 100,  // amount in the smallest currency unit
                currency: "INR",
                receipt: orderId
            };
            instance.orders.create(options, function (err, order) {
                if (err) {
                    console.log(err);
                    reject(err);
                }
                else {
                    //console.log(order);
                    resolve(order);
                }
            });
        })
    },
    verify_Payment: async (details) => {
        const crypto = require("crypto");
        const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
        hmac.update(details['payment[razorpay_order_id]'] + "|" + details['payment[razorpay_payment_id]']);
        let generatedSignature = hmac.digest('hex');

        if (generatedSignature == details['payment[razorpay_signature]']) {
            console.log("Azad checked");
            return;
        }
        else {
            throw new Error("Verification failed");
        }
    },
    Change_state_of_pay_object_AFteR_Payment: async (wkid, userid) => {
        await db.get().collection(consts.userContractdb).updateOne({ userid: objecTId(userid), _id: objecTId(wkid) },
            {
                $set:
                {
                    pay: true
                }
            });
    },
    Change_state_of_payedobject_in_users_notify: async (userid, wkid) => {
        await db.get().collection(consts.messagedb).updateOne({ userid: objecTId(userid), wkid: objecTId(wkid) },
            {
                $set:
                {
                    payed: true
                }
            });
    },
    Save_AI_Worker_Review_Notification: async (workerid, wkid, msg) => {
        var state = {
            userid: objecTId(workerid),
            wkid: objecTId(wkid),
            notview: true,
            msg: msg,
            type: 'ai'
        };
        return await db.get().collection(consts.wrknotify).insertOne(state);
    }
}
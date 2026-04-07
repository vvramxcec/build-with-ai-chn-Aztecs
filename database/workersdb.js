var db = require('../connection/connect')
var consts = require('../connection/consts')
var bcrypt = require('bcryptjs')
var objectId = require('mongodb').ObjectId

module.exports =
{
    Do_signup: async (info) => {
        let data = await db.get().collection(consts.workertmp).insertOne(info);
        return data.ops[0]._id;
    },
    Ckeck_whether_the_user_is_exist_or_NOt: async (email) => {
        return await db.get().collection(consts.workerbase).findOne({ email: email });
    },
    Check_Whether_The_AaDhar_is_EXIST_or_not: async (info) => {
        return await db.get().collection(consts.workerbase).findOne({ aadhar: info.aadhar });
    },
    Do_login: async (info) => {
        var state =
        {
            user: null,
            status: false
        };
        let data = await db.get().collection(consts.workerbase).findOne({ email: info.email });
        if (data) {
            let isexist = await bcrypt.compare(info.password, data.password);
            if (isexist) {
                state.user = data;
                state.status = true;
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
    View_available_Jobs: async () => {
        return await db.get().collection(consts.userContractdb).find({ pay: true }).toArray();
    },
    Assign_Worker_to_Their_Redy_To_join: async (wkid, userid, workerid, dates) => {
        let res = await db.get().collection(consts.assignjob).findOne({ wkid: objectId(wkid), userid: objectId(userid) });
        var wrk =
        {
            workerid: objectId(workerid),
            preferredDates: dates && Array.isArray(dates) ? dates.map(date => date) : null
        };
        if (res) {
            var st = res.workers.findIndex(wks => wks.workerid == workerid);
            console.log(st);
            if (st === -1) {
                await db.get().collection(consts.assignjob).updateOne({ userid: objectId(userid), wkid: objectId(wkid) },
                    {
                        $push:
                        {
                            workers: wrk
                        }
                    });
                return false;
            }
            else {
                return true;
            }
        }
        else {
            var wk =
            {
                wkid: objectId(wkid),
                userid: objectId(userid),
                workers: [wrk]
            };
            await db.get().collection(consts.assignjob).insertOne(wk);
            return false;
        }
    },
    Evaluvate_The_Worker_Count_CompairWithDate_andCount: async (userid, wkid) => {
        let res = await db.get().collection(consts.userContractdb).findOne({ userid: objectId(userid), _id: objectId(wkid) });
        const startDate = new Date(res.sdate);
        const endDate = new Date(res.edate);
        const timeDifference = endDate - startDate;
        const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24)) + 1;
        var maxemp = daysDifference * res.empno;
        console.log(maxemp);
        let wrkinfo = await db.get().collection(consts.assignjob).findOne({ userid: objectId(userid), wkid: objectId(wkid) });
        console.log("Array Length", wrkinfo);
        if (wrkinfo) {
            console.log("Aza Here", wrkinfo.workers.length + 1);
            if (maxemp >= (wrkinfo.workers.length + 1)) {
                await db.get().collection(consts.userContractdb).updateOne({ userid: objectId(userid), _id: objectId(wkid) },
                    {
                        $set:
                        {
                            isfull: false
                        }
                    });
                return false;
            }
            else {
                await db.get().collection(consts.userContractdb).updateOne({ userid: objectId(userid), _id: objectId(wkid) },
                    {
                        $set:
                        {
                            isfull: true
                        }
                    });
                return true;
            }
        }
        else {
            return false;
        }
    },
    Get_state_off_first_message_to_worker: async (userid, wkid) => {
        let info = await db.get().collection(consts.userContractdb).findOne({ userid: objectId(userid), _id: objectId(wkid) });
        return info.firstwrkmsg;
    },
    Update_state_off_first_message_to_worker: async (userid, wkid) => {
        return await db.get().collection(consts.userContractdb).updateOne({ userid: objectId(userid), _id: objectId(wkid) },
            {
                $set:
                {
                    firstwrkmsg: false
                }
            });
    },
    GetWorKers_FOR_first_Message_To_first_no_OF_workers: async (userid, wrkid) => {
        var info = await db.get().collection(consts.assignjob).aggregate([
            { $match: { userid: objectId(userid), wkid: objectId(wrkid) } },
            { $unwind: "$workers" },
            { $project: { userid: 1, wkid: 1, workers: 1, date: "$workers.preferredDates" } },
            { $lookup: { from: consts.userContractdb, localField: "wkid", foreignField: "_id", as: "workerinfo", } },
            { $project: { userid: 1, wkid: 1, workers: 1, date: 1, workerinfo: { $arrayElemAt: ["$workerinfo", 0], }, }, },
        ]).toArray();
        return info;
    },
    Check_whether_a_new_notification_Appear_Or_not: async (userid) => {
        return await db.get().collection(consts.wrknotify).findOne({ userid: objectId(userid) });
    },
    If_worker_view_WrkMessage_change_object: async (userid) => {
        await db.get().collection(consts.wrknotify).updateMany({ userid: objectId(userid) },
            {
                $set:
                {
                    notview: false
                }
            });
    },
    view_Work_notification_Befor_work_starting_to_each_selected_workers: async (userid) => {
        return await db.get().collection(consts.wrknotify).find({ userid: objectId(userid) }).sort({ _id: -1 }).toArray();
    },
    Check_whether_The_No_of_worker_already_full_in_a_referd_date_or_not: async (date, number, userid, wkid) => {
        var objs =
        {
            state: [],
            isfull: false
        };
        console.log(date);
        if (date != null) {
            for (let i = 0; i < date.length; i++) {
                var datess = await db.get().collection(consts.assignjob).aggregate([
                    {
                        $match: {
                            "workers.preferredDates": date[i],
                            userid: objectId(userid),
                            wkid: objectId(wkid)
                        }
                    }
                ]).toArray();
                if (datess[0]) {
                    var get_workarray = datess[0].workers;
                    function countWorkersWithPreferredDate(d) {
                        let count = 0;
                        get_workarray.forEach(worker => {
                            if (worker.preferredDates && worker.preferredDates.includes(d)) {
                                count++;
                            }
                        });
                        return count;
                    }

                    const numberOfWorkersWithDate = countWorkersWithPreferredDate(date[i]);
                    if (numberOfWorkersWithDate >= number) {
                        objs.state.push(`In This Date ${date[i]} Contain ${numberOfWorkersWithDate} Workers So The Maximum Number(${number}) Reached Select Another Date!`);
                        objs.isfull = true;
                    }
                }
            }
        }

        console.log(objs);
        return objs;
    },
    Get_No_of_emplee_User_Want_For_compairing_with_noOf_worker_dayBy_Day: async (userid, wkid) => {
        return await db.get().collection(consts.userContractdb).findOne({ userid: objectId(userid), _id: objectId(wkid) });
    },
    Get_lates_isfull_OBJECT_for_worker_message: async (userid, wrkid) => {
        let resc = await db.get().collection(consts.userContractdb).findOne({ userid: objectId(userid), _id: objectId(wrkid) });
        return resc.isfull;
    },
    Re_Arrange_workers_According_assending_order_of_the_date: async (userid, wkid) => {
        var info = await db.get().collection(consts.assignjob).findOne({ userid: objectId(userid), wkid: objectId(wkid) });
        if (!info) return null;
        var data = info.workers;
        data.sort((a, b) => {

            if (a.preferredDates === null && b.preferredDates !== null) {
                return 1;
            } else if (a.preferredDates !== null && b.preferredDates === null) {
                return -1;
            } else if (a.preferredDates !== null && b.preferredDates !== null) {
                return new Date(a.preferredDates[0]) - new Date(b.preferredDates[0]);
            }
            return 0;
        });

        return await db.get().collection(consts.assignjob).updateOne({ userid: objectId(userid), wkid: objectId(wkid) },
            {
                $set:
                {
                    workers: data
                }
            });
    }
}
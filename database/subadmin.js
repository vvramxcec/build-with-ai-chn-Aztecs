var db = require("../connection/connect");
var consts = require("../connection/consts");
var objectId = require("mongodb").ObjectId;
var bcrypt = require("bcryptjs");

module.exports = {
  Do_Admin_Login: async (info) => {
    var state = {
      user: null,
      status: false,
    };
    let data = await db.get().collection(consts.subadmin).findOne({ name: info.name });
    if (data) {
      if (info.password == data.password) {
        state.user = data;
        state.status = true;
        return state;
      } else {
        return { status: false };
      }
    } else {
      return { status: false };
    }
  },
  Shoew_Worker_Users_AND_accept_OR_reJect: async (dis) => {
    return await db.get().collection(consts.workertmp).find({ district: dis }).toArray();
  },
  Accept_Workers_signup: async (info) => {
    info.password = await bcrypt.hash(info.password, 10);
    await db.get().collection(consts.workerbase).insertOne(info);
    return info;
  },
  Remove_accepted_Workers_FROM_teMp: async (id) => {
    return await db.get().collection(consts.workertmp).deleteOne({ _id: objectId(id) });
  },
  Shoew_Hiree_Users_AND_accept_OR_reJect: async () => {
    return await db.get().collection(consts.hireetmp).find().toArray();
  },
  Accept_Hirees_signup: async (info) => {
    info.password = await bcrypt.hash(info.password, 10);
    await db.get().collection(consts.hireebase).insertOne(info);
    return info;
  },
  Remove_accepted_Hirees_FROM_teMp: async (id) => {
    return await db.get().collection(consts.hireetmp).deleteOne({ _id: objectId(id) });
  },
  List_Number_OF_contract_Reqyest_from_USeRs: async (district) => {
    return await db.get().collection(consts.userContractdb).aggregate([
      { $match: { district: district, ctaccept: false, }, },
      { $lookup: { from: consts.userbase, localField: "userid", foreignField: "_id", as: "user", }, },
      { $project: { sname: 1, lno: 1, address: 1, district: 1, late: 1, long: 1, empno: 1, salary: 1, stime: 1, entim: 1, sdate: 1, edate: 1, userid: 1, wktype: 1, ctaccept: 1, user: { $arrayElemAt: ["$user", 0], }, }, },
    ]).toArray();
  },
  Accept_user_Jobequest_AND_Notify_WorkerS: async (wkid, userid) => {
    console.log(wkid, userid);
    return await db.get().collection(consts.userContractdb).updateOne({ _id: objectId(wkid), userid: objectId(userid) }, { $set: { ctaccept: true, }, });
  },
  Get_WorkS_and_Today_Worker_Details: async (userid, wkid) => {
    console.log(userid, wkid);
    return await db.get().collection(consts.assignjob).aggregate([
      { $match: { userid: objectId(userid), wkid: objectId(wkid) } },
      { $unwind: "$workers", },
      { $lookup: { from: consts.userContractdb, localField: "wkid", foreignField: "_id", as: "wkinfo", }, },
      { $project: { userid: 1, workers: 1, wkinfo: { $arrayElemAt: ["$wkinfo", 0], }, }, },
      { $lookup: { from: consts.userbase, localField: "userid", foreignField: "_id", as: "user", }, },
      { $project: { workerid: "$workers.workerid", wkinfo: 1, userinfo: { $arrayElemAt: ["$user", 0], }, }, },
      { $lookup: { from: consts.workerbase, localField: "workerid", foreignField: "_id", as: "worker", }, },
      { $project: { wkinfo: 1, userinfo: 1, wrkerinfo: { $arrayElemAt: ["$worker", 0], }, }, },
    ]).toArray();
  },
  Reverse_the_current_active_Workers: async (id, count) => {
    console.log("azaddd count", count);
    const info = await db.get().collection(consts.assignjob).findOne({ _id: objectId(id) });
    const firstTwoWorkers = info.workers.slice(0, count);
    const remainingWorkers = info.workers.slice(count);
    const shiftedWorkers = remainingWorkers.concat(firstTwoWorkers);
    return await db.get().collection(consts.assignjob).updateOne({ _id: objectId(id) }, { $set: { workers: shiftedWorkers } });
  },
  View_Current_Running_Works_and_user: async () => {
    return await db.get().collection(consts.userContractdb).aggregate([
      { $lookup: { from: consts.userbase, localField: "userid", foreignField: "_id", as: "user", }, },
      { $project: { _id: 1, sname: 1, lno: 1, address: 1, district: 1, late: 1, long: 1, empno: 2, salary: 400, stime: 1, entim: 1, sdate: 1, edate: 1, userid: 1, wktype: 1, ctaccept: 1, isfull: 1, pay: 1, isreqpay: 1, wkinfo: { $arrayElemAt: ["$user", 0], }, }, },
    ]).toArray();
  },
  Get_worhers_that_are_under_current_Running_work: async (userid, wkid) => {
    return await db.get().collection(consts.assignjob).aggregate([
      { $match: { userid: objectId(userid), wkid: objectId(wkid), }, },
      { $unwind: "$workers", },
      { $project: { wkerid: "$workers.workerid", }, },
      { $lookup: { from: consts.workerbase, localField: "wkerid", foreignField: "_id", as: "workerinfo", }, },
      { $project: { workerinfo: { $arrayElemAt: ["$workerinfo", 0], }, }, },
    ]).toArray();
  },
  PayMent_request_TO_User_Message: async (userid, wkid) => {
    let res = await db.get().collection(consts.messagedb).findOne({ userid: objectId(userid), wkid: objectId(wkid) });
    var pay = {
      msg: null,
      reqpay: true,
    };
    let info = await db.get().collection(consts.userContractdb).findOne({ userid: objectId(userid), _id: objectId(wkid) });

    const startDate = new Date(info.sdate);
    const endDate = new Date(info.edate);
    const differenceMs = endDate - startDate;
    const daysDifference = Math.floor(differenceMs / (1000 * 60 * 60 * 24)) + 1;
    var total = daysDifference * info.empno * info.salary;
    pay.msg = "Please Pay " + total + " To Complete Job Recruitment";

    if (res) {
      return await db.get().collection(consts.messagedb).updateOne({ userid: objectId(userid), wkid: objectId(wkid) }, { $push: { info: pay, }, });
    } else {
      var msg = {
        userid: objectId(userid),
        wkid: objectId(wkid),
        info: [pay],
      };
      return await db.get().collection(consts.messagedb).insertOne(msg);
    }
  },
  Blurr_Payment_request_After_admin_requesting: async (userid, wkid) => {
    return await db.get().collection(consts.userContractdb).updateOne({ userid: objectId(userid), _id: objectId(wkid) }, { $set: { isreqpay: true, }, });
  },
  If_SUB_admin_accept_job_Contractrequest_Notify_Is_accept: async (wkid, userid) => {
    let info = await db.get().collection(consts.messagedb).findOne({ _id: objectId(wkid), userid: objectId(userid) });
    var infos = {
      msg: "Your Contract Request Accepted Waiting For Payment Request And Final Ckeck Have A Good Day ",
    };
    if (info) {
      return await db.get().collection(consts.messagedb).updateOne({ userid: objectId(userid), wkid: objectId(wkid) }, { $push: { info: infos, }, });
    } else {
      var status = {
        userid: objectId(userid),
        wkid: objectId(wkid),
        payed: false,
        viewed: false,
        info: [infos],
      };
      return await db.get().collection(consts.messagedb).insertOne(status);
    }
  },
  Get_Time_state_expire_Or_not: async (id) => {
    return await db.get().collection(consts.userContractdb).findOne({ _id: objectId(id) });
  },
  Change_state_of_time_object: async (id) => {
    let res = await db.get().collection(consts.userContractdb).updateOne({ _id: objectId(id) }, { $set: { time1: false, time2: true } });
    console.log("Second");
    return res;
  },
  Change_Time_status_For_Both_Time_End_andTimeRunning: async (id) => {
    return await db.get().collection(consts.userContractdb).updateOne({ _id: objectId(id) }, { $set: { time2: false, time1: true, replywk: true } });
  },
  Preveous_day_Work_alert_To_Workers: async (userid, wrkid) => {
    return await db.get().collection(consts.assignjob).aggregate([
      { $match: { userid: objectId(userid), wkid: objectId(wrkid) } },
      { $unwind: "$workers" },
      { $project: { userid: 1, wkid: 1, workers: 1, date: "$workers.preferredDates" } },
      { $lookup: { from: consts.userContractdb, localField: "wkid", foreignField: "_id", as: "workerinfo", } },
      { $project: { userid: 1, wkid: 1, workers: 1, date: 1, workerinfo: { $arrayElemAt: ["$workerinfo", 0], }, }, },
    ]).toArray();
  },
  Work_alert_message_To_Worker: async (userid, wkid, sdate, edate) => {
    var state = {
      userid: objectId(userid),
      wkid: objectId(wkid),
      notview: true,
      msg: "Your Work is in tomorrow at " + sdate + " to " + edate
    };
    return await db.get().collection(consts.wrknotify).insertOne(state);
  },
  Set_Workers_messagedORnot_Object_Tofalse: async (id) => {
    return await db.get().collection(consts.userContractdb).updateOne({ _id: objectId(id) }, { $set: { replywk: false } });
  },
  Enable_Notification_ICON_PaymenT_request_BY_sub_admiN: async (userid, wkid) => {
    await db.get().collection(consts.messagedb).updateOne({ userid: objectId(userid), wkid: objectId(wkid) }, { $set: { viewed: false } });
  },
  Work_alert_message_To_Workerss: async (userid, wkid, sdate, edate) => {
    var state = {
      userid: objectId(userid),
      wkid: objectId(wkid),
      notview: true,
      msg: "Your Work is in tomorrow at " + sdate + " to " + edate
    };
    return await db.get().collection(consts.wrknotify).insertOne(state);
  },
  Remove_ExistingWorker_Notification: async (wkid) => {
    await db.get().collection(consts.wrknotify).deleteMany({ wkid: objectId(wkid) });
  }
};

var db = require('../connection/connect')
var consts = require('../connection/consts')
var objectId = require('mongodb').ObjectId
var bcrypt = require('bcryptjs')

module.exports =
{
    Do_Admin_Login: async (info) => {
        let data = await db.get().collection(consts.adminbase).findOne({ name: info.name });
        if (data && info.password == data.password) {
            console.log("Helloo", data);
            return true;
        } else {
            throw new Error("Invalid Username or Password");
        }
    },
    Shoew_Worker_Users_AND_accept_OR_reJect: async () => {
        return await db.get().collection(consts.workertmp).find().toArray();
    },
    Accept_Workers_signup: async (info) => {
        info.password = await bcrypt.hash(info.password, 10)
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
        info.password = await bcrypt.hash(info.password, 10)
        await db.get().collection(consts.hireebase).insertOne(info);
        return info;
    },
    Remove_accepted_Hirees_FROM_teMp: async (id) => {
        return await db.get().collection(consts.hireetmp).deleteOne({ _id: objectId(id) });
    }
}
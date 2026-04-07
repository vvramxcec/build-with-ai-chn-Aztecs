var db = require('../connection/connect')
var consts = require('../connection/consts')
var bcrypt = require('bcryptjs')

module.exports =
{
    Do_signup: async (info) => {
        let data = await db.get().collection(consts.hireetmp).insertOne(info);
        return data.ops[0]._id;
    },
    Ckeck_whether_the_user_is_exist_or_NOt: async (email) => {
        return await db.get().collection(consts.hireebase).findOne({ email: email });
    },
    Check_Whether_The_AaDhar_is_EXIST_or_not: async (info) => {
        return await db.get().collection(consts.hireebase).findOne({ aadhar: info.aadhar });
    },
    Do_login: async (info) => {
        var state =
        {
            user: null,
            status: false
        }
        let data = await db.get().collection(consts.hireebase).findOne({ email: info.email });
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
    }
}
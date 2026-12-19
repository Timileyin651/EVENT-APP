import mongoose, { Document, Model, Schema } from "mongoose";


const passportLocalMongoose = require('passport-local-mongoose');

interface IUser extends Document{
    username: string,
    email:string,
    role: 'creator' | 'attendee'
}

const UserSchema: Schema  = new Schema({
    email: {
        type:String,
        required:true,
        unique:true,
        trim:true
    },
    role:{
        type: String,
        enum: [
        'creator',
        'attendee'
        ],
        default: 'attendee'
    }
    
})

//usermodel plugin
UserSchema.plugin(passportLocalMongoose.default);

//indexing
// UserSchema.index({ role: 1})

const UserModel: Model<IUser> = mongoose.model<IUser>(
    'eventUser',
    UserSchema
)

module.exports = UserModel;
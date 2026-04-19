const mongoose = require('mongoose');

const userSchema = new mongoose.Schema ({
     fullName:{
        type:String,
        required:true,
     },
     
     email:{
        type:String,
        required:true,
        unique:true
     },
     
     googleId:{
        type:String,
        unique:true,
        sparse:true
     },
     
     role:{
        type:String,
        enum:["admin", "manager", "employee"],
        default:"employee"
     },
     
     profilePicture:{
        type:String
     },
     
     assignedTasks:[{
        type:mongoose.SchemaTypes.ObjectId,
        ref:'tasks'
     }],
     
     createdTasks:[{
        type:mongoose.SchemaTypes.ObjectId,
        ref:'tasks'
     }]
},{
    timestamps:true 
})

const userModel = mongoose.model('users', userSchema)

module.exports = userModel
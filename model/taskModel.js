const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema ({
     taskName:{
        type:String,
        required:true,
     },
     
     description:{
        type:String
     },
     
     status:{
        type:String,
        enum:['pending','in-progress','completed'],
        default:'pending'
     },
     
     createdBy:{
        type:mongoose.SchemaTypes.ObjectId,
        ref:'users',
        required:true
     },
     
     assignedTo:{
        type:mongoose.SchemaTypes.ObjectId,
        ref:'users'
     },
     
     priority:{
        type:String,
        enum:['low','medium','high'],
        default:'medium'
     }
},{
    timestamps:true 
})

const taskModel = mongoose.model('tasks', taskSchema)

module.exports = taskModel
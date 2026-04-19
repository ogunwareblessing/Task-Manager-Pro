const mongoose = require('mongoose')

mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log('connected to mongoDB');
}).catch((error)=>{
     console.log('error connecting to database:',error.message);
     
})
const express = require('express');
require('dotenv').config()
 require('./database/database')
const PORT = process.env.PORT || 9000;
const userRouter = require('./routes/userRouter')

const app = express();
app.use(express.json());
 app.use(userRouter)


 

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    
})
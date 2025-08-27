import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import session from "express-session";
import { dirname,join } from "path";
import { fileURLToPath } from "url";
const __dirname = dirname(fileURLToPath(import.meta.url));

const app=express();
const port=3000;

var tasks=[];
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "Login",
  password: "12345",
  port: 5432,
});

db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use("/styles",express.static("styles"));

app.use(session({
  secret: "mySecretKey",
  resave: false,
  saveUninitialized: false
}));

app.set("view engine","ejs")
app.set("views",[
    join(__dirname, "views"),
])

app.get("/home",(req,res)=>{
    res.sendFile(__dirname + "/layouts/index.html");
})

app.get("/login",(req,res)=>{
    res.sendFile(__dirname + "/layouts/login.html");
})

app.get("/signup",(req,res)=>{
    res.sendFile(__dirname + "/layouts/signup.html");
})

app.get("/personal",async (req, res) => {
    if(!req.session.email){
       return res.sendFile(__dirname + "/layouts/login.html");
    }
     const result= await db.query("SELECT id, tasktitle, taskdetail, task_date, task_time FROM personaltasks WHERE user_email= $1",
        [req.session.email]
     )
    return res.render("index.ejs",
        {tasks:result.rows});
})

app.get("/offical",async (req, res) => {
    if(!req.session.email){
       return res.sendFile(__dirname + "/layouts/login.html");
    }
      const result= await db.query("SELECT id, tasktitle, taskdetail, task_date, task_time FROM officaltasks WHERE user_email= $1",
        [req.session.email]
     )
    return res.render("officaltask.ejs",
        {tasks:result.rows});
})

app.get("/study",async (req, res) => {
    if(!req.session.email){
       return res.sendFile(__dirname + "/layouts/login.html");
    }
     const result= await db.query("SELECT id, tasktitle, taskdetail, task_date, task_time FROM studytasks WHERE user_email= $1",
        [req.session.email]
     )
    return res.render("studytask.ejs",
        {tasks:result.rows});
})

app.post("/sign-in",async (req,res)=>{
    const name= req.body["Name"];
    const username= req.body["username"];
    const email= req.body["email"];
    const password= req.body["password"];
    const rePassword= req.body["re-enter-password"];
    if(req.body["re-enter-password"]!==password){
      return  res.sendFile(__dirname + "/layouts/signup.html");
    }
    await db.query("INSERT INTO users(name,username,email,password) VALUES ($1,$2,$3,$4)",
        [name,username,email,password]
    )
    req.session.email=email;
    return res.redirect("/home")
})

app.post("/login",async (req,res)=>{
    const email=req.body["email"];
    const password=req.body["password"];
    console.log(email,password);
    const result=await db.query("SELECT email,password FROM users where email=$1",
        [email]
    );
    console.log(result.rows);
     if(result.rows.length===0){
        return res.sendStatus(404);
    }
    console.log(result.rows[0].password);
    if(password===result.rows[0].password){
        req.session.email=email;
       return res.sendFile(__dirname+"/layouts/index.html");
    }
    else{
      return  res.sendFile(__dirname+ "/layouts/login.html");
    } 
})

app.post("/addPersonalTask", async (req, res) => {
     const newtaskTitle = req.body["tasktitle"]; 
     const newtaskDetail = req.body["taskdetail"]; 
     const newtaskDate = req.body["task_date"]; 
     const newtaskTime = req.body["task_time"]; 
      if(!req.session.email){
       return res.sendFile(__dirname + "/layouts/login.html");
    }
     await db.query("INSERT INTO personaltasks ( tasktitle, taskdetail, task_date,  task_time, user_email) VALUES ($1,$2,$3,$4,$5)",
        [newtaskTitle, newtaskDetail , newtaskDate , newtaskTime,req.session.email]   
    )
    const result= await db.query("SELECT id, tasktitle, taskdetail, task_date, task_time FROM personaltasks WHERE user_email= $1",
        [req.session.email]
    )
    console.log(result.rows)
     return res.render("index.ejs",
    {tasks:result.rows});
})
app.post("/addOfficalTask", async (req, res) => {
     const newtaskTitle = req.body["tasktitle"]; 
     const newtaskDetail = req.body["taskdetail"]; 
     const newtaskDate = req.body["task_date"]; 
     const newtaskTime = req.body["task_time"]; 
      if(!req.session.email){
       return res.sendFile(__dirname + "/layouts/login.html");
    }
     await db.query("INSERT INTO officaltasks ( tasktitle, taskdetail, task_date,  task_time, user_email) VALUES ($1,$2,$3,$4,$5)",
        [newtaskTitle, newtaskDetail , newtaskDate , newtaskTime,req.session.email]   
    )
    const result= await db.query("SELECT id, tasktitle, taskdetail, task_date, task_time FROM officaltasks WHERE user_email= $1",
        [req.session.email]
    )
    console.log(result.rows)
     return res.render("officaltask.ejs",
    {tasks:result.rows});
})

app.post("/addStudyTask", async (req, res) => {
     const newtaskTitle = req.body["tasktitle"]; 
     const newtaskDetail = req.body["taskdetail"]; 
     const newtaskDate = req.body["task_date"]; 
     const newtaskTime = req.body["task_time"]; 
      if(!req.session.email){
       return res.sendFile(__dirname + "/layouts/login.html");
    }
     await db.query("INSERT INTO studytasks ( tasktitle, taskdetail, task_date,  task_time, user_email) VALUES ($1,$2,$3,$4,$5)",
        [newtaskTitle, newtaskDetail , newtaskDate , newtaskTime,req.session.email]   
    )
    const result= await db.query("SELECT id, tasktitle, taskdetail, task_date, task_time FROM studytasks WHERE user_email= $1",
        [req.session.email]
    )
    console.log(result.rows)
     return res.render("studytask.ejs",
    {tasks:result.rows});
})
app.post("/deletePersonalTask", async (req, res) => {
    const Id = Number(req.body["deleteTask"]);
    await db.query("DELETE FROM personaltasks WHERE id=$1", [Id]);
    res.redirect("/personal");
})


app.post("/deleteOfficalTask", async (req, res) => {
    const Id = Number(req.body["deleteTask"]);
    await db.query("DELETE FROM officaltasks WHERE id=$1", [Id]);
    res.redirect("/offical");
})

app.post("/deleteStudyTask", async (req, res) => {
    const Id = Number(req.body["deleteTask"]);
    await db.query("DELETE FROM studytasks WHERE id=$1", [Id]);
    res.redirect("/study");
})

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
}) 
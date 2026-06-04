import mysql from "mysql2"

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "vuecrud"
})

db.connect((err) => {
    if (err) {
        console.log("Database gagal connect")
        console.log(err)
        return
    }
    console.log("Database connected")
})

export default db
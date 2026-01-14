import express from 'express'
import mysql from 'mysql'
import cors from 'cors'
import { configDB } from './configDB.js'

const db=mysql.createConnection(configDB)
const app=express()
app.use(cors())
app.use(express.json())
const port=8000

//összes kategória:
app.get('/books/categories',(request,response)=>{
    const sql="SELECT id,name FROM categories order by name"
    db.query(sql,(error,result)=>{
            if(error){
                console.log(error);
                response.status(500).json({error:"Adatbázis Hiba!!"})              
            }else{
                response.status(200).send(result)
            }
    })

})
//összes könyv:
app.get('/books',(request,response)=>{
    const sql="SELECT books.id,books.title,books.author,books.description,books.cover,books.rating,categories.name category from books,categories where books.category_id=categories.id order by books.title"
    db.query(sql,(error,result)=>{
            if(error){
                console.log(error);
                response.status(500).json({error:"Adatbázis Hiba!!"})              
            }else{
                response.status(200).send(result)
            }
    })

})
//egy bizonyos kategóriába tartozó könyvek listája:
app.get('/books/categ/:categId',(request,response)=>{
    const {categId} =request.params
    const sql="SELECT books.id,books.title,books.author,books.description,books.cover,books.rating,categories.name  category from books,categories where books.category_id=categories.id and categories.id=?  order by books.title"
    const values=[categId]
    db.query(sql,values,(error,result)=>{
            if(error){
                console.log(error);
                response.status(500).json({error:"Adatbázis Hiba!!"})              
            }else{
                response.status(200).send(result)
            }
    })

})
//Egy könyv lekérdezése az cím részlet alapján:
app.get('/books/title/:searchedText',(request,response)=>{   
    const {searchedText } =request.params  
    const sql=`SELECT books.id,books.title,books.author,books.description,books.cover,books.rating,categories.name  category 
        from books,categories where books.category_id=categories.id and instr(books.title,?)>0 order by books.title`        
    const values=[searchedText]
    db.query(sql,values,(error,result)=>{
            if(error){
                console.log(error);
                response.status(500).json({error:"Adatbázis Hiba!!"})              
            }else{
                response.status(200).send(result)
            }
    })

})
app.get('/books/author/:author', (request, response)=>{
    const {author} = request.params
    const sql=`select books.id, books.title, books.author, books.description, books.cover, books.rating, categories.name 
        from books, categories where books.category_id=categories.id and instr(books.author, ?)>0 order by books.title`
    const values=[author]
    db.query(sql,values,(error, result)=>{
        if(error){
            console.log(error);
            response.status(500).json({error:"Adatbázis Hiba"})
        }else{
            response.status(200).send(result)
        }
    })
})
//új könyv hozzáadása:
app.post('/books',(request,response)=>{
    const {title,author,description,category_id,cover,rating}=request.body
    if(!title || !author || !description || !category_id || !cover || !rating){
        return response.status(400).json({error:"Minden mező kötelező!"})
    }
    const sql="insert into books (title,author,description,category_id,cover,rating) values (?,?,?,?,?,?)"
    const values=[title,author,description,category_id,cover,rating]
    db.query(sql,values,(error,result)=>{
            if(error){
                console.log(error);
                response.status(500).json({error:"Adatbázis Hiba!!"})              
            }else{
                response.status(201).send({id:result.insertId,title,author,description,category_id,cover,rating})
            }
    })

})
//törlés
app.delete('/books/:id',(request,response)=>{
    const {id} =request.params
    const sql="delete from books where id=?"
    const values=[id]
    db.query(sql,values,(error,result)=>{
            if(error){
                console.log(error);
                return response.status(500).json({error:"Adatbázis Hiba!!"})              
            }
            if(result.affectedRows==0){
                return response.status(404).json({error:"A megadott könyv nem létetik!"})
            }
            return response.status(200).json({msg:"Sikeres törlés!"})
    })

})
//módosítás id alapján:
app.put("/books/:id",(req,resp)=>{
    const {id} = req.params
    const {title, author, description, cover,rating} = req.body
     if(!title || !author || !description || !cover || !rating){
        return resp.status(400).json({error:"Minden mező kötelező!"})
    }
    const sql = "UPDATE books SET title = ?, author = ?, description = ?, cover = ?, rating = ? WHERE id = ?;"
    const values = [title, author, description, cover, rating, id]
     db.query(sql,values,(error,result)=>{
        if(error){
           return resp.status(500).json({msg:error})
        
        }else{
            return resp.status(200).send(result)
        }
    })
})


app.listen(port,()=>console.log(`server listening on port : ${port}`))
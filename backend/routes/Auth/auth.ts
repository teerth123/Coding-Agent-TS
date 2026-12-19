import { Router } from "express";
import { authMiddleware, signupMiddleware } from "../../middleware/z.middleware";
import {db} from "../../src/prisma/db"
import bcrypt from "bcrypt"
import jwt  from "jsonwebtoken";

const JWTSecret = Bun.env.JWTSecret

export const authRouter = Router()

authRouter.post("/signup", signupMiddleware, async(req, res)=>{
    try{
        if(!JWTSecret){
            return res.json({
                "msg":"no secret found",
                "status":"-"
            })
        }
        
        const email = String(req.body.email).toLowerCase()
        const password = req.body.password

        const existing = await db.orm.public.user.where({
            email:email
        }).first()
        if(existing!=undefined){
            return res.json({
                "msg":"account already exists, sign in",
                "status":"-"
            })
        }

        const hashedPass = await bcrypt.hash(password, 10)

        const newUser = await db.orm.public.user.create({
            email:email,
            password:hashedPass
        })

        
        const token = await jwt.sign({email, id:newUser.id}, JWTSecret, {expiresIn:"30d"})

        return res.json({
            "msg":"acc created succ",
            "status":"+",
            "token":token
        })

    }catch(e){
        console.error("signup failed", e)
        return res.status(500).json({
            "msg":"something went wrong",
            "status":"-"
        })
    }
})

authRouter.post("/signin", signupMiddleware, async(req, res)=>{

    try{
        const email = String(req.body.email).toLowerCase()
        const password = req.body.password

        const existing = await db.orm.public.user.where({
            email:email
        }).select("password", "id").first()
        if(!existing){
            return res.json({
                "msg":"no account found, sign up first"
            })
        }
        const checkPass = await bcrypt.compare(password, existing.password)
        if(!checkPass){
            return res.json({
                "msg":"password doesn't match"
            })
        }

        if(!JWTSecret){
            return res.json({
                "msg":"no secret found",
                "status":"-"
            })
        }
        const token = await jwt.sign({email:email, id:existing.id}, JWTSecret, {expiresIn:"30d"})
        return res.json({
            token
        })
    }catch(e){
        console.error("signin failed", e)
        return res.status(500).json({
            "msg":"something went wrong",
            "status":"-"
        })
    }
})

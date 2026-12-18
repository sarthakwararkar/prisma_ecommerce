import { PrismaClient } from "@prisma/client/extension";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { Prismaclient } from "../main.js";
import {hashSync} from "bcrypt"

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../secrets.js";
import { BadRequestException } from "../exceptions/bad_requesr.js";
import { ErrorCode } from "../exceptions/rootexp.js";
import { UnprocessableEntity } from "../exceptions/validation.js";
import { signupSchema } from "../schema/users.js";

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await Prismaclient.user.findUnique({
            where: { email }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Compare passwords
        const isMatch = bcrypt.compareSync(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const signup = async (req:Request , res:Response , next:NextFunction)=>{
    try{

       signupSchema.parse(req.body)
       const {email , password , name} = req.body ;


       let user = await Prismaclient.user.findFirst({where:{email}}) ;

       if(user){
        return next( new BadRequestException('user already exist' ,ErrorCode.USER_ALREADY_EXIST));
       }

       user = await Prismaclient.user.create({
        data:{
            name , email , password:hashSync(password , 10)
        }
       })

       res.json(user);

    }
    catch(error:any){
        return next(new UnprocessableEntity(error?.issues ,'Unproceesable entity' , ErrorCode.UNPROCESSABLE_ENTITY)) ;
    }

}
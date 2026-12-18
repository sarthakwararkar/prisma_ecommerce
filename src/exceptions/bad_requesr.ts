import { ErrorCode, HttpException } from "./rootexp.js";


export class BadRequestException extends HttpException{
    constructor(message:string , erroCode:ErrorCode){
        super(message, erroCode , 400 , null) ;
    }
}
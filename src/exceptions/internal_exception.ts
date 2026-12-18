import { ErrorCode, HttpException } from "./rootexp.js";

export class InternalExceptions extends HttpException{
    constructor(message:string , errors:any , errorCode:number){
        super(message, errorCode, 500 , errors)
    }
}
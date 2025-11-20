import connect from "@/app/lib/db";
import User from "@/app/lib/models/user";
import { NextResponse } from "next/server";
import { Types } from "mongoose";

const ObjectId = require("mongoose").Types.ObjectId;

export const GET = async () => {
    try{
        await connect();
        const users = await User.find({});
        return new NextResponse (JSON.stringify(users), {
            status: 200,
        });
    }
    catch (error: any) {
        return new NextResponse("Error Fetching Response"+ error.message , {
            status: 500,
        });
    }
}


export const POST = async (request: Request) => {
    try {
        const body = await request.json();
        await connect();
        const newUser = await new User(body);
        await newUser.save();

        return new NextResponse (
            JSON.stringify({message : "User Created Successfully", user: newUser}),
            { status: 200 }
        )
    }
    catch (error: any) {
        return new NextResponse("Error Creating User"+ error.message , {
            status: 500,
        });
    }
}

export const PATCH = async (request: Request) => {
    try{
        const body = await request.json();
        const { userId, newUserName }   = body;
        await connect();
        if(!userId || !newUserName){
            return new NextResponse(
                JSON.stringify({ message: "userId and newUserName are required" }),
                { status: 400 }
            );
        }
        if(!Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid userId" }),
                { status: 400 }
            );
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { username: newUserName },
            { new: true }
        );

        if(!updatedUser){
            return new NextResponse(
                JSON.stringify({ message: "User not found in database" }),
                { status: 404 }
            );
        }

        return new NextResponse (
            JSON.stringify({ message: "Username Updated Successfully", user: updatedUser }),
            { status: 200 }
        )

    }
    catch (error: any) {
        return new NextResponse("Error Updating User"+ error.message , {
            status: 500,
        });
    }
}

export const DELETE = async (request: Request) => {
    try{
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");
        await connect();
        if(!userId){
            return new NextResponse(
                JSON.stringify({ message: "userId is required" }),
                { status: 400 }
            );
        }
        if(!Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid userId" }),
                { status: 400 }
            );
        }

        await connect();
        const deletedUser = await User.findByIdAndDelete(
            new Types.ObjectId(userId)
        );

        if(!deletedUser){
            return new NextResponse(
                JSON.stringify({ message: "User not found in database" }),
                { status: 404 }
            );
        }
        return new NextResponse (
            JSON.stringify({ message: "User Deleted Successfully", user: deletedUser }),
            { status: 200 }
        );
    }
    catch (error: any) {
        return new NextResponse("Error Deleting User"+ error.message , {
            status: 500,
        });
    }
}
import connect from "@/app/lib/db";
import User from "@/app/lib/models/user";
import { NextResponse } from "next/server";
import { Types } from "mongoose";
import Category from "@/app/lib/models/category";


export const GET = async (request: Request) => {

    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");

        await connect();
        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid or Missing userId" }),
                { status: 400 }
            );
        }

        await connect();
        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(
                JSON.stringify({ message: "User not found in the Database" }),
                { status: 400 }
            );
        }
        const categories = await Category.find({ user: new Types.ObjectId(userId) });
        return new NextResponse (JSON.stringify(categories), {
            status: 200,
        });

    }catch (error: any) {
        return new NextResponse("Error Fetching Categories: "+ error.message , {
            status: 500,
        });
    }
}

export const POST = async (request: Request) => {
    try{
        const {searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");
        const body = await request.json();
        const { title } = body;

        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid or Missing userId" }),
                { status: 400 }
            );
        }
        if(!title){
            return new NextResponse(
                JSON.stringify({ message: "Category title is required" }),
                { status: 400 }
            );
        }
        await connect();
        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(
                JSON.stringify({ message: "User not found in the Database" }),
                { status: 400 }
            );
        }
        const newCategory = new Category({
            title,
            user: new Types.ObjectId(userId),
        });
        await newCategory.save();

        return new NextResponse (
            JSON.stringify({ message: "Category Created Successfully", category: newCategory }),
            { status: 200 }
        );


    }catch (error: any) {
        return new NextResponse("Error Fetching Categories: "+ error.message , {
            status: 500,
        });
    }
};
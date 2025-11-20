import connect from "@/app/lib/db";
import User from "@/app/lib/models/user";
import { NextResponse } from "next/server";
import { Types } from "mongoose";
import Category from "@/app/lib/models/category";
import { request } from "http";
import Blog from "@/app/lib/models/blog";
import { parse } from "path";


export const GET = async (request: Request) => {
    try{
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");
        const categoryId = searchParams.get("categoryId");
        const searchKey = searchParams.get("keywords");
        const startDate = searchParams.get("startDate");
        const endDate = searchParams.get("endDate");
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");

        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid or Missing userId" }),
                { status: 400 }
            );
        }
        if(!categoryId || !Types.ObjectId.isValid(categoryId)){
            return new NextResponse(
                JSON.stringify({ message: "Missing or Invalid Category Id" }),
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
        const category = await Category.findById(categoryId);
        if(!category){
            return new NextResponse(
                JSON.stringify({ message: "Category not found" }),
                { status: 404 }
            );
        }  
        const filters:any = { user: new Types.ObjectId(userId), category: new Types.ObjectId(categoryId) };

        if(searchKey){
            filters.$or = [
                { title: { $regex: searchKey, $options: "i" } },
                { description: { $regex: searchKey, $options: "i" } }
            ];
        }

        if(startDate && endDate){
            filters.createdAt = {
                $gte: new Date(startDate + "T23:59:59.999Z"),
                $lte: new Date(endDate)
            };
        }else if(startDate){
            filters.createdAt = { $gte: new Date(startDate + "T23:59:59.999Z") };
        }else if(endDate){
            filters.createdAt = { $lte: new Date(endDate + "T23:59:59.999Z") };
        }
        const skip = (page - 1) * limit;

        const blogs = await Blog.find(filters).sort({createdAt: "asc"}).skip(skip).limit(limit);
        return new NextResponse(
            JSON.stringify({ message: "Blogs fetched successfully", blogs }),
            { status: 200 }
        );

    }catch (error: any) {
        return new NextResponse(
            JSON.stringify({ message: "Internal Server Error", error: error.message }),
            { status: 500 }
        );
    }
}


export const POST = async (request: Request) => {
    try{
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");
        const categoryId = searchParams.get("categoryId");
        const body = await request.json();
        const { title, description } = body;

        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid or Missing userId" }),
                { status: 400 }
            );
        }
        if(!categoryId || !Types.ObjectId.isValid(categoryId)){
            return new NextResponse(
                JSON.stringify({ message: "Missing or Invalid Category Id" }),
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
        const category = await Category.findById(categoryId);
        if(!category){
            return new NextResponse(
                JSON.stringify({ message: "Category not found" }),
                { status: 404 }
            );
        } 
        const newBlog = new Blog({
            title,
            description,
            user: new Types.ObjectId(userId),
            category: new Types.ObjectId(categoryId)
        });

        await newBlog.save();

        return new NextResponse(
            JSON.stringify({ message: "Blog created successfully", blog: newBlog }),
            { status: 201 }
        );
    }catch (error: any) {
        return new NextResponse(
            JSON.stringify({ message: "Internal Server Error", error: error.message }),
            { status: 500 }
        );
    }
}
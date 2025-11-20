import { NextResponse } from "next/server";
import { authMiddleWare } from "./middlewares/api/authMiddleWare";

export const config = {
    matcher: "/api/:path*",
};

export default function middleware(request: Request) {
    const authResult = authMiddleWare(request);
    if (!authResult.is && request.url.includes("/api/blogs")) {
        return new NextResponse(
            JSON.stringify({ message: "Unauthorized" }),
            { status: 401 }
        );
    }
    return NextResponse.next();
}
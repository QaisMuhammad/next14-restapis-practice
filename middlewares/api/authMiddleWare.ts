const validate = (token:any)=>{
    const validToken = true;
    if (!validToken || !token) {
        return false;
    }
    return true;
}   

export function authMiddleWare(request: Request) {
    const token = request.headers.get("Authorization")?.split(" ")[1];
    return {is : validate(token)};
}
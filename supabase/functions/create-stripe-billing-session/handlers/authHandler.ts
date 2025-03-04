
export function getAuthToken(req: Request): string {
  const authHeader = req.headers.get('Authorization');
  
  if (!authHeader) {
    console.error("No Authorization header found");
    throw new Error('Missing Authorization header');
  }
  
  const parts = authHeader.split(' ');
  
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    console.error("Invalid Authorization header format");
    throw new Error('Invalid Authorization header format');
  }
  
  const token = parts[1];
  
  if (!token) {
    console.error("No token found in Authorization header");
    throw new Error('Missing token in Authorization header');
  }
  
  console.log("Auth token extracted successfully");
  return token;
}

export async function verifyUserToken(supabase: any, token: string) {
  try {
    console.log("Verifying JWT token...");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    
    if (userError) {
      console.error("JWT verification failed:", userError);
      throw new Error(`Token verification failed: ${userError.message}`);
    }
    
    if (!userData?.user) {
      console.error("No user data found after token verification");
      throw new Error('User not found');
    }
    
    console.log("User verified successfully:", userData.user.id);
    return userData.user;
  } catch (error) {
    console.error("Error verifying token:", error);
    throw new Error(`Authentication error: ${error.message}`);
  }
}

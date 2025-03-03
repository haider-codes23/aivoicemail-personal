
export async function verifyUserToken(supabaseAdmin: any, token: string) {
  console.log("Token extracted, verifying...");
  
  const { data: jwt, error: jwtError } = await supabaseAdmin.auth.getUser(token);
  
  if (jwtError || !jwt?.user) {
    console.error("Error verifying JWT:", jwtError?.message || "User not found");
    throw new Error('Error authenticating user: ' + (jwtError?.message || "User not found"));
  }
  
  const userId = jwt.user.id;
  console.log("User authenticated, ID:", userId);
  
  return jwt.user;
}

export function getAuthToken(req: Request) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    console.error("Missing authorization header");
    throw new Error('Missing authorization header');
  }

  console.log("Authorization header found:", authHeader.substring(0, 15) + "...");
  return authHeader.replace('Bearer ', '');
}

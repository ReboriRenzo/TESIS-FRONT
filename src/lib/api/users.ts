export const getUsers = async () => {
  const response = await fetch("http://localhost:3010/users/getUsers");
  const data = await response.json();
  return data;
}

export const login = async (email: string, password: string) => {
  const response = await fetch("http://localhost:3010/users/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  return data;
}
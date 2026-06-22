const BASE_URL = 'https://api.everrest.educata.dev';

// დამხმარე ფუნქცია ჰედერების ავტომატური გენერირებისთვის
const getHeaders = (includeAuth = false) => {
  const headers = {
    'Content-Type': 'application/json',
    'accept': 'application/json'
  };
  
  if (includeAuth) {
    const token = localStorage.getItem('access_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  
  return headers;
};

export const AuthService = {
  
  // 1. Sign up (რეგისტრაცია)
  // სვაგერის მიხედვით ობიექტი უნდა შეიცავდეს: email, password, firstName, lastName, age
  signUp: async (userData) => {
    const response = await fetch(`${BASE_URL}/auth/sign-up`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData),
    });
    if (!response.ok) throw new Error('რეგისტრაცია ჩაიშალა');
    return response.json();
  },

  // 2. Sign in (ავტორიზაცია)
  // აბრუნებს access_token-ს, რომელსაც ვინახავთ localStorage-ში
  signIn: async (credentials) => {
    const response = await fetch(`${BASE_URL}/auth/sign-in`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(credentials), // { email, password }
    });
    
    if (!response.ok) throw new Error('არასწორი მეილი ან პაროლი');
    
    const data = await response.json();
    if (data.access_token) {
      localStorage.setItem('access_token', data.access_token);
    }
    return data;
  },

  // 3. Get current user (მიმდინარე მომხმარებლის მონაცემები)
  // მოითხოვს ავტორიზაციას (ტოკენს)
  getCurrentUser: async () => {
    const response = await fetch(`${BASE_URL}/auth/user`, {
      method: 'GET',
      headers: getHeaders(true),
    });
    if (!response.ok) throw new Error('მომხმარებლის წამოღება ვერ მოხერხდა');
    return response.json();
  },

  // 4. Verify email (იმეილის ვერიფიკაცია)
  // სვაგერში ამას სჭირდება ტოკენი (რომელიც იმეილზე მიდის), გადაეცემა ბოდიში: { token: "..." }
  verifyEmail: async (token) => {
    const response = await fetch(`${BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ token }),
    });
    if (!response.ok) throw new Error('ვერიფიკაცია ჩაიშალა');
    return response.json();
  },

  // 5. Recovery password (პაროლის აღდგენის მოთხოვნა - იმეილის გაგზავნა)
  recoveryPassword: async (email) => {
    const response = await fetch(`${BASE_URL}/auth/recovery-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error('აღდგენის მოთხოვნა ვერ გაიგზავნა');
    return response.json();
  },

  // 6. Change password (პაროლის შეცვლა პროფილიდან)
  // მოითხოვს ავტორიზაციას. გადაეცემა: { oldPassword, newPassword }
  changePassword: async (passwordData) => {
    const response = await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(passwordData),
    });
    if (!response.ok) throw new Error('პაროლის შეცვლა ჩაიშალა');
    return response.json();
  },

  // 7. Update user data (მომხმარებლის მონაცემების განახლება)
  // სვაგერში ეს არის PUT მეთოდი /auth/user-ზე. მოითხოვს ავტორიზაციას.
  updateUserData: async (updatedData) => {
    const response = await fetch(`${BASE_URL}/auth/user`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(updatedData), // { firstName, lastName, age }
    });
    if (!response.ok) throw new Error('მონაცემების განახლება ვერ მოხერხდა');
    return response.json();
  },

  // 8. Log out (სისტემიდან გამოსვლა)
  // ვინაიდან სვაგერზე არ არის ენდფოინთი, უბრალოდ ვშლით ლოკალურ ტოკენს
  logOut: () => {
    localStorage.removeItem('access_token');
    window.location.reload(); // გვერდის გადატვირთვა სტატუსის გასანულებლად
  }
};
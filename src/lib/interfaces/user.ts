export interface User {
    id: string;
    display_name: string;
    name: string;   
    lastname: string;
    email: string;
    role: string;
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
    auth_user?: {
        id: string;
        email: string;
        email_confirmed_at?: string;
        last_sign_in_at?: string;
        created_at: string;
        banned_until?: string;
    };
}

export interface UserCreate {
    display_name: string;
    name: string;
    lastname: string;
    email: string;
    role: string;
    password: string;
}
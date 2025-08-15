export interface User {
    _id: string; // Add this line
    name: string;
    email: string;
    }
    export interface Message {
        sender: {
          id: string;
          name: string;
        };
        receiverId: string;
        content: string;
      }
      
 export interface ChatProps {
    selectedUser: User | null;
  }
  export interface UserListProps {
    onSelectUser: (user: User) => void; // ✅ Explicitly typed function
  }
 export interface FormData {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }
  
  export interface FormErrors {
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }
  
  export interface PasswordStrength {
    strength: number;
    label: string;
    color: string;
  }
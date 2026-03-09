import { LoginForm } from "@/features/auth/container/LoginForm";
import { SignUpForm } from "@/features/auth/container/SignupForm";

// Generate static pages for login and signup
export function generateStaticParams() {
    return [{ authType: "login" }, { authType: "signup" }];
}

interface Props {
    params: Promise<{
        authType: "signup" | "login";
    }>;
}

export default async function AuthenticationPage({ params }: Props) {
    const { authType } = await params;

    return <>{authType === "signup" ? <SignUpForm /> : <LoginForm />}</>;
}

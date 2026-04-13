import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Loader2 } from "lucide-react";

const Login = () => {
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    navigate("/");
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await signIn(loginEmail, loginPassword);
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      navigate("/");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    const { error } = await signUp(registerEmail, registerPassword, registerUsername);
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setSuccess("Account created! Redirecting...");
      setTimeout(() => navigate("/"), 800);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4"
      style={{
        background: "radial-gradient(ellipse at 70% 20%, #FDF2F2 0%, transparent 50%), radial-gradient(ellipse at 30% 80%, #F1F4FF 0%, transparent 50%), #FCF9F9",
      }}
    >
      {/* Decorative elements */}
      <div
        className="absolute top-16 right-16 w-[200px] h-[200px] rounded-3xl bg-cover bg-center opacity-20 hidden md:block"
        style={{ backgroundImage: "url(https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200&h=200&fit=crop)" }}
      />
      <div
        className="absolute bottom-20 left-16 w-40 h-40 rounded-full hidden md:block"
        style={{ background: "radial-gradient(circle, rgba(164,48,115,0.15) 0%, transparent 70%)", filter: "blur(40px)" }}
      />

      {/* Logo */}
      <div className="text-center mb-8">
        <Link to="/">
          <h1 className="font-black text-3xl md:text-4xl text-[#545F73]" style={{ letterSpacing: -1.8 }}>
            Hira Sonic Atelier
          </h1>
        </Link>
        <p className="mt-1 text-[10px] font-bold tracking-[2px] text-[#7F7575] uppercase">
          THE DIGITAL GALLERY OF SOUND
        </p>
      </div>

      {/* Card */}
      <Card className="w-full max-w-[480px] border-0 shadow-none bg-[#FDF2F2] rounded-3xl relative z-10">
        <CardContent className="p-6 md:p-12">
          {error && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-red-50 text-red-600 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 px-4 py-3 rounded-2xl bg-green-50 text-green-600 text-sm">
              {success}
            </div>
          )}

<Tabs defaultValue="login" className="w-full" onValueChange={() => { setError(""); setSuccess(""); }}>
            <TabsList className="bg-transparent p-0 h-auto gap-8 mb-8 w-full justify-start">
              <TabsTrigger
                value="login"
                className="bg-transparent px-0 pb-2 text-base font-bold data-[state=active]:bg-transparent data-[state=active]:text-[#545F73] data-[state=active]:shadow-none data-[state=inactive]:text-[#7F7575] data-[state=inactive]:bg-transparent rounded-none data-[state=active]:border-b-2 data-[state=active]:border-[#A43073]"
              >
                Login
              </TabsTrigger>
              <TabsTrigger
                value="register"
                className="bg-transparent px-0 pb-2 text-base font-bold data-[state=active]:bg-transparent data-[state=active]:text-[#545F73] data-[state=active]:shadow-none data-[state=inactive]:text-[#7F7575] data-[state=inactive]:bg-transparent rounded-none data-[state=active]:border-b-2 data-[state=active]:border-[#A43073]"
              >
                Register
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="flex flex-col gap-5">
                <div>
                  <label className="text-[10px] font-bold tracking-[2px] text-[#4D4545] uppercase">EMAIL</label>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    className="mt-2 bg-white border-0 rounded-full h-14 px-6 text-sm text-[#545F73] placeholder:text-[#7F7575] focus-visible:ring-[#A43073]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold tracking-[2px] text-[#4D4545] uppercase">PASSWORD</label>
                    <button
                      type="button"
                      className="text-xs font-medium text-[#A43073] hover:underline"
                      onClick={() => { setError(""); setSuccess("Password reset is coming soon."); }}
                    >
                      Forgot?
                    </button>
                  </div>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    className="mt-2 bg-white border-0 rounded-full h-14 px-6 text-sm text-[#545F73] placeholder:text-[#7F7575] focus-visible:ring-[#A43073]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 rounded-full px-8 py-3 bg-gradient-to-r from-rose-500/90 to-rose-600 text-white font-bold text-lg tracking-wide uppercase transition-all duration-300 ease-in-out hover:from-rose-600 hover:to-rose-700 hover:scale-105 active:scale-95 shadow-md shadow-rose-500/30 focus:outline-none focus:ring-4 focus:ring-rose-500/50 disabled:opacity-60 disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <>LOGIN <ArrowRight size={18} /></>}
                </button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="flex flex-col gap-5">
                <div>
                  <label className="text-[10px] font-bold tracking-[2px] text-[#4D4545] uppercase">USERNAME</label>
                  <Input
                    type="text"
                    placeholder="Choose a username"
                    value={registerUsername}
                    onChange={(e) => setRegisterUsername(e.target.value)}
                    required
                    className="mt-2 bg-white border-0 rounded-full h-14 px-6 text-sm text-[#545F73] placeholder:text-[#7F7575] focus-visible:ring-[#A43073]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold tracking-[2px] text-[#4D4545] uppercase">EMAIL</label>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    required
                    className="mt-2 bg-white border-0 rounded-full h-14 px-6 text-sm text-[#545F73] placeholder:text-[#7F7575] focus-visible:ring-[#A43073]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold tracking-[2px] text-[#4D4545] uppercase">PASSWORD</label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    required
                    minLength={6}
                    className="mt-2 bg-white border-0 rounded-full h-14 px-6 text-sm text-[#545F73] placeholder:text-[#7F7575] focus-visible:ring-[#A43073]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 rounded-full px-8 py-3 bg-gradient-to-r from-rose-500/90 to-rose-600 text-white font-bold text-lg tracking-wide uppercase transition-all duration-300 ease-in-out hover:from-rose-600 hover:to-rose-700 hover:scale-105 active:scale-95 shadow-md shadow-rose-500/30 focus:outline-none focus:ring-4 focus:ring-rose-500/50 disabled:opacity-60 disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <>REGISTER <ArrowRight size={18} /></>}
                </button>
              </form>
            </TabsContent>

            {/* Divider */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-[#F0EDED]" />
              <span className="text-[10px] font-bold tracking-[2px] text-[#7F7575] uppercase">
                OR CONTINUE WITH
              </span>
              <div className="flex-1 h-px bg-[#F0EDED]" />
            </div>

            {/* Social */}
            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1 rounded-full h-12 bg-white border-[#F0EDED] text-sm font-medium text-[#4D4545] hover:bg-white/80 gap-3"
                onClick={() => { setError("Social login is coming soon. Use the demo account for now."); }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Google
              </Button>
              <Button
                variant="outline"
                className="flex-1 rounded-full h-12 bg-white border-[#F0EDED] text-sm font-medium text-[#4D4545] hover:bg-white/80 gap-3"
                onClick={() => { setError("Social login is coming soon. Use the demo account for now."); }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Facebook
              </Button>
            </div>
          </Tabs>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="mt-8 text-center px-4">
        <p className="text-[11px] text-[#7F7575] opacity-60">
          By continuing, you agree to Hira Sonic Atelier's Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};

export default Login;

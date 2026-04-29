import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api";
import logo from "../assets/Lgo.png";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(username, password);

    if (res.status === "success") {
      localStorage.setItem("user", JSON.stringify(res.data));
      navigate("/dashboard");
    } else {
      alert(res.message);
    }
  };

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      navigate("/dashboard");
    }
  }, [navigate]);

  return (
    <div className="w-full h-screen bg-gray-100 flex justify-center items-center">
      <div className="w-[clamp(300px,40vw,450px)] bg-white p-6 mx-auto rounded-lg shadow-md">
        <img src={logo} alt="" className="w-20 lg:w-24 mx-auto" />
        <h1 className="text-center text-3xl md:text-4xl font-bold leading-none">
          <span style={{ color: "#00b481" }}>RS dental</span> <span style={{ color: "#0172db" }}>care</span>
        </h1>
        <p className="text-center text-[12px] md:text-[14px] text-gray-400">by drg. Rahmalita Sari</p>
        <div className="space-y-5">
          <h4 className="text-l font-semibold mt-3 mb-2 px-3">Sign In</h4>
          <form className="flex flex-col  space-y-4 px-3" onSubmit={handleSubmit}>
            <input
              className="outline-0 px-4 rounded-md py-2 bg-gray-100 focus:bg-gray-200"
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              className="outline-0 px-4 rounded-md py-2 bg-gray-100 focus:bg-gray-200"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="btn-login mx-auto w-1/2 p-1 rounded-md mt-4 mb-3 bg-[#0172db] hover:bg-[#0867bf] font-semibold text-white shadow-sm cursor-pointer" type="submit">
              Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;

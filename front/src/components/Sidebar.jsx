import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/Logoo.png";

function Sidebar({ open, setOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // Menu dasar untuk semua role
  const menu = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Data Pasien", path: "/patients" },
    { name: "Pengaturan Akun", path: "/settings" },
  ];

  // Menu khusus admin — sisipkan sebelum "Pengaturan Akun"
  if (isAdmin) {
    menu.splice(2, 0, { name: "Kelola Staff", path: "/staff" });
  }

  return (
    <div
      className={`
  shrink-0 w-56 h-screen bg-gray-100 shadow-md flex flex-col
  fixed top-0 left-0 md:static z-50
  ${open ? "translate-x-0" : "-translate-x-full"}
  md:translate-x-0
  transition-transform duration-300
`}
    >
      <img src={logo} className="w-20 mx-auto mt-8" alt="" />
      <h1 className="text-center text-2xl font-bold leading-none ">
        <span style={{ color: "#00b481" }}>RS dental</span> <span style={{ color: "#0172db" }}>care</span>
      </h1>

      <ul className=" my-3 px-2 pt-3 divide-y divide-gray-300">
        {menu.map((item, index) => (
          <li
            key={index}
            className={`py-1 px-3 cursor-pointer text-black rounded-md ${location.pathname === item.path ? "bg-[#0172db] text-white font-semibold" : "hover:bg-gray-200 hover:font-semibold"}`}
            onClick={() => {
              navigate(item.path);
              setOpen(false);
            }}
          >
            {item.name}
          </li>
        ))}
      </ul>

      <button className="mx-2 py-2 px-3 cursor-pointer rounded-md text-black bg-gray-200 mt-3 shadow hover:font-semibold hover:bg-gray-300" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
}

export default Sidebar;

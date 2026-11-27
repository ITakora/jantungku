import DashboardNavbar from "../components/DashboardNavbar.jsx";
import SymptomsInput from "../input/SymptomsInput.jsx";

const AdminDashboard = () => {
    return (
        <>
            <DashboardNavbar nameNav1="Symptoms" to1="/admin/symptoms" nameNav2="History" to2="/admin/history" />
            <SymptomsInput/>
        </>
    )
}


export default AdminDashboard
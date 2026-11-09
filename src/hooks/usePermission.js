import { useSelector } from "react-redux";  

export default function usePermission (){
    const permission = useSelector((s)=> s.auth?.permission?? []);

    // DISEGN_MODE = true -> show all menu before fix api /permission 
    const DESIGN_MODE = true;
    const hasPermission = (code)=> DESIGN_MODE || !code || permission.includes(code);
    return {permission,hasPermission};

}
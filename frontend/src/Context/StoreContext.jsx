import { createContext, useEffect, useState } from "react";
import { food_list, menu_list } from "../assets/assets";
import axios from "axios";
export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {

    const url = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/+$/, "");
    const [food_list, setFoodList] = useState([]);
    const [foodError, setFoodError] = useState(false);
    const [cartItems, setCartItems] = useState({});
    const [token, setToken] = useState("")
    const [searchQuery, setSearchQuery] = useState("");
    const currency = "₹";
    const deliveryCharge = 50;

    const addToCart = async (itemId) => {
        if (!cartItems[itemId]) {
            setCartItems((prev) => ({ ...prev, [itemId]: 1 }));
        }
        else {
            setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
        }
        if (token) {
            await axios.post(url + "/api/cart/add", { itemId }, { headers: { token } });
        }
    }

    const removeFromCart = async (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }))
        if (token) {
            await axios.post(url + "/api/cart/remove", { itemId }, { headers: { token } });
        }
    }

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            try {
              if (cartItems[item] > 0) {
                let itemInfo = food_list.find((product) => product._id === item);
                totalAmount += itemInfo.price * cartItems[item];
            }  
            } catch (error) {
                
            }
            
        }
        return totalAmount;
    }

    const fetchFoodList = async () => {
        try {
            setFoodError(false);
            const response = await axios.get(url + "/api/food/list");
            setFoodList(Array.isArray(response.data?.data) ? response.data.data : []);
        } catch (error) {
            setFoodError(true);
            setFoodList([]);
        }
    }

    const loadCartData = async (token) => {
        try {
            const headers = typeof token === "string" ? { token } : token;
            const response = await axios.post(url + "/api/cart/get", {}, { headers });
            if (response.data?.success && response.data?.cartData) {
                setCartItems(response.data.cartData);
            } else {
                // Clear stale or invalid session token so UI stays interactive
                localStorage.removeItem("token");
                setToken("");
                setCartItems({});
            }
        } catch (error) {
            setCartItems({});
        }
    }

    useEffect(() => {
        async function loadData() {
            await fetchFoodList();
            if (localStorage.getItem("token")) {
                setToken(localStorage.getItem("token"))
                await loadCartData({ token: localStorage.getItem("token") })
            }
        }
        loadData()
    }, [])

    const contextValue = {
        url,
        food_list,
        foodError,
        menu_list,
        cartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        token,
        setToken,
        loadCartData,
        setCartItems,
        currency,
        deliveryCharge,
        searchQuery,
        setSearchQuery
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    )

}

export default StoreContextProvider;
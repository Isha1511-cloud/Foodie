import React, { useContext } from 'react'
import './FoodDisplay.css'
import FoodItem from '../FoodItem/FoodItem'
import { StoreContext } from '../../Context/StoreContext'

const FoodDisplay = ({category}) => {

  const {food_list, foodError, searchQuery} = useContext(StoreContext);

  const query = (searchQuery || "").trim().toLowerCase();
  const items = (food_list || []).filter((item) => {
    if (query) {
      return [item.name, item.category, item.description]
        .some((field) => (field || "").toLowerCase().includes(query));
    }
    return category === "All" || category === item.category;
  });

  return (
    <div className='food-display' id='food-display'>
      <h2>{query ? `Search results for "${searchQuery.trim()}"` : "Top dishes near you"}</h2>
      <div className='food-display-list'>
        {items.map((item)=>(
          <FoodItem key={item._id} image={item.image} name={item.name} desc={item.description} price={item.price} id={item._id}/>
        ))}
      </div>
      {foodError && items.length === 0 ? (
        <p className='food-display-empty'>Unable to load menu items right now. Please check your connection or backend URL.</p>
      ) : query && items.length === 0 && (
        <p className='food-display-empty'>No dishes found. Try a different name or category.</p>
      )}
    </div>
  )
}

export default FoodDisplay

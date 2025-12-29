const loginPage=document.getElementById("loginPage");
const app=document.getElementById("app");
const username=document.getElementById("username");
const password=document.getElementById("password");
const loginError=document.getElementById("loginError");
const welcomeUser=document.getElementById("welcomeUser");

function login(){
  if(username.value && password.value){
    localStorage.setItem("loggedIn","true");
    localStorage.setItem("user",username.value);
    showApp();
  }else{loginError.innerText="Enter username & password";}
}
function showApp(){
  loginPage.style.display="none";
  app.style.display="block";
  welcomeUser.innerText="Hi, "+localStorage.getItem("user")+" 👋 Enjoy cooking!";
}
function logout(){localStorage.clear(); location.reload();}
function togglePass(){password.type=password.type==="password"?"text":"password";}


if(localStorage.getItem("loggedIn")==="true") showApp();

let favorites=JSON.parse(localStorage.getItem("favorites"))||[];
let currentMeal=null;

const recipeContainer=document.getElementById("recipeContainer");
const favContainer=document.getElementById("favContainer");
const favBtn=document.getElementById("favBtn");
const search=document.getElementById("search");
const categorySelect=document.getElementById("categorySelect");

const recipeModal=document.getElementById("recipeModal");
const modalTitle=document.getElementById("modalTitle");
const modalImg=document.getElementById("modalImg");
const ingredients=document.getElementById("ingredients");
const instructions=document.getElementById("instructions");
const video=document.getElementById("video");
const close=document.querySelector(".close");
const addFavBtn=document.getElementById("addFavBtn");
const printBtn=document.getElementById("printBtn");
const ratingEl=document.getElementById("rating");
const cookingTimeEl=document.getElementById("cookingTime");


async function getRecipes(query=""){
  const terms=query.toLowerCase().split(" ");
  const res=await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=`);
  const data=await res.json();
  if(!data.meals){displayRecipes(null,recipeContainer);return;}
  const filtered=data.meals.filter(m=>{
    return terms.every(t=> m.strMeal.toLowerCase().includes(t) || Object.values(m).some(v=>v && v.toLowerCase().includes(t)));
  });
  displayRecipes(filtered,recipeContainer);
}

function displayRecipes(meals,container){
  container.innerHTML="";
  if(!meals){container.innerHTML="<p class='empty'>No recipes found 😢</p>";return;}
  meals.forEach(m=>{
    const card=document.createElement("div");
    card.className="recipe-card";
    card.innerHTML=`<img src="${m.strMealThumb}"><h3>${m.strMeal}</h3>`;
    card.onclick=()=>showRecipe(m.idMeal);
    container.appendChild(card);
  });
}


async function showRecipe(id){
  const res=await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
  const m=(await res.json()).meals[0];
  currentMeal=m;
  recipeModal.style.display="block";
  modalTitle.innerText=m.strMeal;
  modalImg.src=m.strMealThumb;

  const time=Math.floor(Math.random()*41)+20;
  cookingTimeEl.innerText=`⏱ Cooking Time: ${time} mins`;

  instructions.innerText=m.strInstructions;


  ingredients.innerHTML="";
  const checklist=JSON.parse(localStorage.getItem("checklist"))||{};
  for(let i=1;i<=20;i++){
    const ing=m[`strIngredient${i}`];
    const mea=m[`strMeasure${i}`];
    if(ing && ing.trim()){
      const checked=checklist[m.idMeal] && checklist[m.idMeal][ing]?"checked":"";
      ingredients.innerHTML+=`<li><input type="checkbox" data-ingredient="${ing}" ${checked}> ${ing} - ${mea}</li>`;
    }
  }
  ingredients.querySelectorAll("input[type=checkbox]").forEach(chk=>{
    chk.addEventListener("change",()=>{
      const ingredient=chk.dataset.ingredient;
      if(!checklist[m.idMeal]) checklist[m.idMeal]={};
      checklist[m.idMeal][ingredient]=chk.checked;
      localStorage.setItem("checklist",JSON.stringify(checklist));
    });
  });

 
  if(m.strYoutube){ const vidId=new URL(m.strYoutube).searchParams.get("v"); video.src="https://www.youtube.com/embed/"+vidId;}
  else video.src="";


  loadRating(m.idMeal);
  displayRatingStars();
  addFavBtn.innerText=favorites.some(f=>f.idMeal===m.idMeal)?"❤️ Added to Favourites":"❤️ Add to Favourite";
}


function loadRating(mealId){
  const ratings=JSON.parse(localStorage.getItem("ratings"))||{};
  const rating=ratings[mealId]||0;
  updateStars(rating);
  return rating;
}
function updateStars(rating){
  ratingEl.innerHTML="";
  for(let i=1;i<=5;i++){
    const star=document.createElement("span");
    star.dataset.star=i;
    star.textContent=i<=rating?"★":"☆";
    ratingEl.appendChild(star);
  }
}
function displayRatingStars(){
  ratingEl.querySelectorAll("span").forEach(star=>{
    star.addEventListener("click",()=>{
      const s=Number(star.dataset.star);
      const ratings=JSON.parse(localStorage.getItem("ratings"))||{};
      ratings[currentMeal.idMeal]=s;
      localStorage.setItem("ratings",JSON.stringify(ratings));
      updateStars(s);
    });
  });
}


addFavBtn.onclick=()=>{
  if(!currentMeal) return;
  const i=favorites.findIndex(f=>f.idMeal===currentMeal.idMeal);
  if(i===-1){favorites.push(currentMeal);addFavBtn.innerText="❤️ Added to Favourites";}
  else{favorites.splice(i,1);addFavBtn.innerText="❤️ Add to Favourite";}
  localStorage.setItem("favorites",JSON.stringify(favorites));
  updateFavCount();
};


printBtn.onclick=()=>{
  const printWindow=window.open("","_blank","width=800,height=600");
  printWindow.document.write(`<h1>${currentMeal.strMeal}</h1>`);
  printWindow.document.write(`<img src="${currentMeal.strMealThumb}" style="width:100%;max-width:400px;">`);
  printWindow.document.write("<h3>Ingredients</h3><ul>");
  for(let i=1;i<=20;i++){
    const ing=currentMeal[`strIngredient${i}`];
    const mea=currentMeal[`strMeasure${i}`];
    if(ing) printWindow.document.write(`<li>${ing} - ${mea}</li>`);
  }
  printWindow.document.write("</ul>");
  printWindow.document.write("<h3>Instructions</h3>");
  printWindow.document.write(`<p>${currentMeal.strInstructions}</p>`);
  printWindow.document.close();
  printWindow.print();
};


close.onclick=()=>{recipeModal.style.display="none";video.src="";};
window.onclick=e=>{if(e.target===recipeModal){recipeModal.style.display="none";video.src="";}};

search.addEventListener("input",()=>getRecipes(search.value));

async function getCategories(){
  const res=await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
  const data=await res.json();
  data.categories.forEach(c=>{
    const o=document.createElement("option");
    o.value=c.strCategory;
    o.textContent=c.strCategory;
    categorySelect.appendChild(o);
  });
}
categorySelect.addEventListener("change",async()=>{
  if(!categorySelect.value){getRecipes();return;}
  const res=await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${categorySelect.value}`);
  displayRecipes((await res.json()).meals,recipeContainer);
});


function updateFavCount(){favBtn.innerText=`❤️ Favorites (${favorites.length})`;}
favBtn.onclick=showFav;

function showFav(){
  recipeContainer.style.display="none";
  favContainer.style.display="grid";
  updateFavCount();
  if(!favorites.length) favContainer.innerHTML="<p class='empty'>No items are added ❤️</p>";
  else displayRecipes(favorites,favContainer);
  favBtn.innerText="⬅ Back";
  favBtn.onclick=backHome;
}
function backHome(){
  favContainer.style.display="none";
  recipeContainer.style.display="grid";
  updateFavCount();
  favBtn.innerText=`❤️ Favorites (${favorites.length})`;
  favBtn.onclick=showFav;
}

getCategories();
getRecipes();
updateFavCount();

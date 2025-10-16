import { ui, personIcon } from "./ui.js";
import { getNoteIcon, formatDate, getStatus, statusObj } from "./helpers.js";



//GLobal degiskenler
const STATE = {
    map: null,
    layer: null,
    clickedCoords: null,
    notes: JSON.parse(localStorage.getItem('notes') || "[]" )
}

//kullanicinin konumuna gore haritayi yukle
window.navigator.geolocation.getCurrentPosition(
    (e) => loadMap([e.coords.latitude, e.coords.longitude]),
    () =>  loadMap([41.104187, 29.051014])
)


//harita kurulumun uyap
function loadMap(position) {
    
    //harita kurulumu
  STATE.map = L.map("map", { zoomControl: false }).setView(position, 11);

   // haritaya arayüz ekle
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
  }).addTo(STATE.map);

  // kontrolcüyü sağ alta taşı
  L.control.zoom({ position: "bottomright" }).addTo(STATE.map);

   // harita üzerinde bir layer oluştur
  STATE.layer = L.layerGroup().addTo(STATE.map);

  // ekrana marker bas
  const marker = L.marker(position, { icon: personIcon }).addTo(STATE.map)

    // marker'a popup ekle
     marker.bindPopup("<b>Buradasın</b>");

     //haritaya tiklanma
     STATE.map.on("click",onMapClick)

     //notlari ekrana bas ??
     renderNoteCards(STATE.notes)
     renderMarker(STATE.notes)

}

function onMapClick(e) {
    console.log(e)

    //son tiklanilan konumu al
    STATE.clickedCoords = [e.latlng.lat, e.latlng.lng]

    //formu aktif et
    ui.aside.classList.add('add')

    //aside guncelle
    ui.asideTitle.textContent = "Yeni Not"
}

//kapat buttona basildiginda
ui.cancelButton.addEventListener("click",()=>{

    //aside alaninda add classi kaldir
    ui.aside.classList.remove("add")

    //aside basligi degistir
    ui.asideTitle.textContent = "Notlar"

})

//arrow a tiklanildiginda
ui.arrow.addEventListener("click", ()=>{
    ui.aside.classList.toggle("hide")
})

//form submit edildiginde
ui.form.addEventListener("submit",(e)=>{
    e.preventDefault()

    //formdaki alanlara ve verilerine eris
    const title = e.target[0].value
    const date = e.target[1].value
    const status = e.target[2].value

    //form alanlari bos olmasin
    if (!title || !date || !status) {
        return alert("alanlar bos olamaz")
    }

    //note objesi olustur
    const newNote = {
        id: new Date().getTime(),
        title,
        date,
        status,
        coords: STATE.clickedCoords
    }

    //notes dizisine yeni note ekle
    STATE.notes.push(newNote)

    //localStorage guncelle
    localStorage.setItem("notes", JSON.stringify(STATE.notes))

    //ekleme modunu kapat
    ui.aside.classList.remove("add")
    ui.asideTitle.textContent = "Notlar"

    //noktalari ekrana bas ??
    renderNoteCards(STATE.notes)

    //markerlari da bas
    renderMarker(STATE.notes)

})

//not carlarini ekrana bas
function  renderNoteCards(notes) {
    //notes dizisindeki elemanlar kadar don
    const notesHtml = notes
    .map(
      (note) => `
        <li>
          <div>
            <h3>${note.title}</h3>
            <p>${formatDate(note.date)}</p>
            <p class="status">${getStatus(note.status)}</p>
          </div>
          <div class="icons">
            <i data-id="${note.id}" id="fly-btn" class="bi bi-airplane-fill"></i>
            <i data-id="${note.id}" id="trash-btn" class="bi bi-trash"></i>
          </div>
        </li> `
    )
    .join(" ")

    //olusturulan bu html i ekle
    ui.noteList.innerHTML = notesHtml

    //sil butonlarina eris ??
    document.querySelectorAll("#trash-btn").forEach((btn) => {
        //id sinie eris
        const id = +btn.dataset.id

        //butona tiklanildiginda
        btn.addEventListener("click",()=> deleteNote(id))
    })

    //yakinlas button a tiklanilirsa
    document.querySelectorAll("#fly-btn").forEach((btn) => {
        //id ye eris
        const id = +btn.dataset.id

        //tiklanma ani
        btn.addEventListener("click",()=> flyToNote(id))
    })

}

//yakinlasa tiklanildi
const flyToNote = (id) => {

    //tiklanilan notu bul
    const note = STATE.notes.find((note) => note.id === id)

    STATE.map.flyTo(note.coords, 15)
}

//sile tiklanilirsa
const deleteNote = (id) =>{
    //onay al
    if(!confirm("silmek istedigine emin misin?")) return

    //diziden kaldir
    STATE.notes = STATE.notes.filter((note) => note.id !== id)

    //localStorage guncelle
    localStorage.setItem("notes",JSON.stringify(STATE.notes))

    //aryuzu guncelle
    renderMarker(STATE.notes)
    renderNoteCards(STATE.notes)
}

//marker lari isle
function renderMarker(notes) {
    // haritadaki katmana daha önceden eklenmiş marker'ları temizle
    STATE.layer.clearLayers();

    //note dizisi don her biri icin ekrana bas
    notes.forEach((note) => {

        //notun iconu al
        const icon = getNoteIcon(note.status)

       // marker oluştur
       const marker = L.marker(note.coords, { icon }).addTo(STATE.layer);

      // note'ların başlığını popup olarak marker'a ekle
       marker.bindPopup(`<p class="popup">${note.title}<p>`);

    })

}
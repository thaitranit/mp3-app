import React, { useEffect, useRef, useState } from "react"
import SuggestList from "./SuggestList"
import { useDispatch } from "react-redux"
import { fetchDataSearch, fetchHotKey, setName, setValueNew } from "../../features/formSearch/formSearch"
import { useNavigate } from "react-router-dom"

const NavForm = () => {
   const [open, setOpen] = useState(false)
   const [query, setQuery] = useState("")
   const navigate = useNavigate()
   const hasFetchedHotKey = useRef(false)
   const refinput = useRef(null)
   const formRef = useRef(null)
   const dispatch = useDispatch()

   // Debounced live suggestion search
   useEffect(() => {
      const trimmed = query.trim()
      if (!trimmed) {
         dispatch(setValueNew())
         dispatch(setName(""))
         return
      }
      dispatch(setName(trimmed))
      const timer = setTimeout(() => {
         dispatch(fetchDataSearch(trimmed))
      }, 350)
      return () => clearTimeout(timer)
   }, [query, dispatch])

   // Close dropdown when tapping/clicking outside the search form
   useEffect(() => {
      const handleOutside = (e) => {
         if (formRef.current && !formRef.current.contains(e.target)) {
            setOpen(false)
         }
      }
      document.addEventListener("mousedown", handleOutside)
      document.addEventListener("touchstart", handleOutside, { passive: true })
      return () => {
         document.removeEventListener("mousedown", handleOutside)
         document.removeEventListener("touchstart", handleOutside)
      }
   }, [])

   const handleFocus = () => {
      setOpen(true)
      if (!hasFetchedHotKey.current) {
         hasFetchedHotKey.current = true
         dispatch(fetchHotKey())
      }
   }

   const handleSubmit = (e) => {
      e.preventDefault()
      const trimmed = query.trim()
      if (!trimmed) return
      refinput.current?.blur()
      setOpen(false)
      navigate(`/tim-kiem/tatca/${encodeURIComponent(trimmed)}`)
   }

   return (
      <form ref={formRef} onSubmit={handleSubmit} className={open ? "is-collapse" : ""} style={{ position: "relative" }}>
         <div className="form-level">
            <button type="submit" className="header_btn-search" aria-label="Tìm kiếm">
               <i className="icon ic-search"></i>
            </button>
            <input
               type="search"
               inputMode="search"
               enterKeyHint="search"
               autoComplete="off"
               autoCorrect="off"
               spellCheck={false}
               ref={refinput}
               value={query}
               onChange={(e) => {
                  setQuery(e.target.value)
                  if (!open) setOpen(true)
               }}
               onFocus={handleFocus}
               className="header_search"
               placeholder="Tìm kiếm bài hát, nghệ sĩ, lời bài hát..."
            />
            {query.length > 0 && (
               <button
                  onClick={() => {
                     setQuery("")
                     dispatch(setValueNew())
                     refinput.current?.focus()
                  }}
                  type="button"
                  className="header_btn-remove"
                  aria-label="Xóa từ khóa"
               >
                  <i className="icon ic-close"></i>
               </button>
            )}
         </div>
         {open && <SuggestList refinput={refinput} value={query} setValue={setQuery} setOpen={setOpen} />}
      </form>
   )
}

export default NavForm

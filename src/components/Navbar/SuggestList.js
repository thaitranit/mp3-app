/* eslint-disable no-unused-expressions */
import React, { memo } from "react"
import styled from "styled-components"
import { useSelector, useDispatch } from "react-redux"
import { useNavigate } from "react-router-dom"
import { setName } from "../../features/formSearch/formSearch"
import OutstandingItems from "../SearchPage/OutstandingItems"
import LoadingSvg from "../loading/LoadingSvg"

const SuggestListStyles = styled.ul`
   position: absolute;
   overflow: hidden;
   width: 100%;
   left: 0;
   right: 0;
   top: 100%;
   height: auto;
   min-height: 0;
   background-color: var(--primary-bg);
   z-index: 999;
   display: block;
   border-bottom-left-radius: 20px;
   border-bottom-right-radius: 20px;
   box-shadow: 0 8px 24px 0 rgba(0, 0, 0, 0.45);
   padding: 13px 10px;
   color: var(--text-primary);
   .suggest__list--content {
      max-height: min(60vh, calc(100vh - 180px));
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
   }

   div {
      word-break: break-word;
   }

   .search__title {
      font-size: 14px;
      font-weight: 700;
      padding: 0 10px 8px;
      display: flex;
      justify-content: space-between;
   }
   .suggest__item {
      display: flex;
      align-items: baseline;
      border-radius: 4px;
      padding: 10px;
      position: relative;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: pointer;
      .icon {
         font-size: 16px;
         color: var(--text-secondary);
         position: relative;
         top: 3px;
         margin-right: 10px;
      }
      &:hover {
         background-color: var(--alpha-bg);
      }
   }
   .is-oneline {
      overflow: hidden;
      text-overflow: ellipsis;
   }
`

const SuggestList = ({ setOpen, setValue, value, refinput }) => {
   const { entities, loading, entitiesNew } = useSelector((state) => state.formsearch)
   const dispatch = useDispatch()
   const navigate = useNavigate()

   const trimmed = (value || "").trim()

   const goSearch = (keyword) => {
      const kw = (keyword || "").trim()
      if (!kw) return
      dispatch(setName(kw))
      setValue(kw)
      setOpen(false)
      refinput?.current?.blur()
      navigate(`/tim-kiem/tatca/${encodeURIComponent(kw)}`)
   }

   const keywordsList = Array.isArray(entitiesNew) ? entitiesNew?.[0]?.keywords : null
   const suggestionsList = Array.isArray(entitiesNew) ? entitiesNew?.[1]?.suggestions : null

   return (
      <SuggestListStyles className="suggest__list">
         <div className="suggest__list--content">
            {trimmed.length > 0 && (
               <div onClick={() => goSearch(trimmed)} className="suggest__item">
                  <i className="icon ic-search" />
                  <div className="is-oneline">
                     Tìm kiếm <strong>&ldquo;{trimmed}&rdquo;</strong>
                  </div>
               </div>
            )}

            {loading && (
               <div>
                  <li className="suggest__item">
                     <div className="is-oneline w-full h-full text-center">
                        <LoadingSvg isLoadMore></LoadingSvg>
                     </div>
                  </li>
               </div>
            )}

            {Array.isArray(entities) && !trimmed && entities.length > 0 && (
               <>
                  <div className="search__title">Đề xuất cho bạn</div>
                  {entities.map((e, index) => {
                     if (e.link) {
                        return (
                           <div key={index}>
                              <a href={e.link} target={"_blank"} hrefLang="eng" className="suggest__item" rel="noreferrer">
                                 <i className="icon ic-trend" />
                                 <div className="is-oneline">{e.keyword}</div>
                              </a>
                           </div>
                        )
                     }
                     return (
                        <div key={index}>
                           <div onClick={() => goSearch(e.keyword)} className="suggest__item">
                              <i className="icon ic-trend" />
                              <div className="is-oneline">{e.keyword}</div>
                           </div>
                        </div>
                     )
                  })}
               </>
            )}

            {keywordsList && !loading && trimmed.length > 0 && keywordsList.length > 0 && (
               <>
                  <div className="search__title !pt-[8px]">Từ khóa liên quan</div>
                  {keywordsList.map((e, index) => (
                     <div key={index}>
                        <div onClick={() => goSearch(e.keyword)} className="suggest__item">
                           <i className="icon ic-trend" />
                           <div className="is-oneline">{e.keyword}</div>
                        </div>
                     </div>
                  ))}
               </>
            )}

            {suggestionsList && !loading && trimmed.length > 0 && suggestionsList.length > 0 && (
               <>
                  <div className="search__title !pt-[10px]">Gợi ý kết quả</div>
                  {suggestionsList.slice(0, 6).map((e, index) => (
                     <OutstandingItems setOpen={setOpen} isSearch key={e.id || index} data={e}></OutstandingItems>
                  ))}
               </>
            )}
         </div>
      </SuggestListStyles>
   )
}

export default memo(SuggestList)

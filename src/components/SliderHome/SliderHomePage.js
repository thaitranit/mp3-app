import "swiper/css"
import "swiper/css/navigation"
import "swiper/css/pagination"
import React, { memo, useLayoutEffect, useState } from "react"
import styled from "styled-components"
import { Navigation, Autoplay, Pagination, Lazy } from "swiper"
import { Swiper, SwiperSlide } from "swiper/react"
import { useNavigate } from "react-router-dom"
import { useGetHomePage } from "../../api/getHomePage"
import LoadingSkeleton from "../loading/LoadingSkeleton"
import { LazyLoadImage } from "react-lazy-load-image-component"

const SlideStyle = styled.div`
   flex-grow: 1;
   margin: 0 auto;
   position: relative;
   width: 100%;

   .gallery-container {
      align-items: center;
      justify-content: center;
      display: flex;
      position: relative;
      transform-style: preserve-3d;
   }

   .gallery-item {
      height: auto;
      transition: transform 0.5s ease-in-out, opacity 0.5s ease-in-out, z-index 0s linear 0.25s;
      width: 100%;
      z-index: 1;
      opacity: 1;
      border-radius: 8px;
      padding: 15px;
   }

   .gallery-item .zm-card-image {
      border-radius: 8px;
   }

   .zm-card-image {
      display: block;
      position: relative;
      overflow: hidden;
      border-radius: 4px;
      flex-shrink: 0;
   }

   .quickplay-banner {
      position: relative;
      height: 200px;
      border-radius: 10px;
      overflow: hidden;
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 18px;
      cursor: pointer;
      background: #231b2e;
      transition: transform 0.3s ease, box-shadow 0.3s ease;

      &:hover {
         transform: translateY(-2px);
         box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
      }

      &:hover .quickplay-thumb {
         transform: scale(1.06);
      }
   }

   .quickplay-bg {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      filter: blur(22px) brightness(0.45) saturate(1.3);
      transform: scale(1.15);
      z-index: 0;
   }

   .quickplay-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(120deg, rgba(23, 15, 35, 0.72) 0%, rgba(23, 15, 35, 0.35) 100%);
      z-index: 1;
   }

   .quickplay-thumb-wrap {
      position: relative;
      z-index: 2;
      width: 130px;
      height: 130px;
      border-radius: 8px;
      overflow: hidden;
      flex-shrink: 0;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
   }

   .quickplay-thumb {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.4s ease;
   }

   .quickplay-info {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-width: 0;
      gap: 6px;
      color: #fff;
   }

   .quickplay-tag {
      display: inline-block;
      align-self: flex-start;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.6px;
      text-transform: uppercase;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.16);
      color: #f3e8ff;
      backdrop-filter: blur(6px);
   }

   .quickplay-title {
      font-size: 17px;
      font-weight: 700;
      line-height: 1.3;
      color: #fff;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
   }

   .quickplay-desc {
      font-size: 12px;
      line-height: 1.4;
      color: rgba(255, 255, 255, 0.78);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
   }
`

const SliderHomePage = memo(() => {
   const [datas, setData] = useState(null)
   const { data, status } = useGetHomePage()
   const navigate = useNavigate()

   const bannerSection = data?.data?.items?.find((e) => e.sectionType === "banner" && e.items?.length > 0)
   const quickPlaySection = data?.data?.items?.find((e) => e.sectionType === "quickPlay" && e.items?.length > 0)
   const activeItems = bannerSection?.items || quickPlaySection?.items || null

   useLayoutEffect(() => {
      if (activeItems) {
         setData(activeItems)
      }
   }, [status, data, activeItems])

   const navigationPrevRef = React.useRef(null)
   const navigationNextRef = React.useRef(null)

   if (status !== "loading" && (!datas || datas.length === 0) && !activeItems) {
      return null
   }

   try {
      return (
         <SlideStyle>
            <div className="gallery mr-[-15px] ml-[-15px]">
               <div className="gallery-container slider_list min-h-[160px]">
                  <Swiper
                     height={216}
                     modules={[Navigation, Autoplay, Pagination, Lazy]}
                     autoplay={{
                        delay: 3500,
                        disableOnInteraction: false,
                     }}
                     loop={true}
                     loopFillGroupWithBlank={true}
                     pagination={{
                        dynamicBullets: true,
                     }}
                     navigation={{
                        prevEl: navigationPrevRef.current,
                        nextEl: navigationNextRef.current,
                     }}
                     onBeforeInit={(swiper) => {
                        swiper.params.navigation.prevEl = navigationPrevRef.current
                        swiper.params.navigation.nextEl = navigationNextRef.current
                     }}
                     speed={600}
                     allowTouchMove={false}
                     scrollbar={{ draggable: false }}
                     breakpoints={{
                        0: {
                           slidesPerView: 1,
                           allowTouchMove: true,
                           navigation: false,
                           autoplay: {
                              delay: 3000,
                              disableOnInteraction: false,
                           },
                        },
                        600: {
                           slidesPerView: 2,
                           allowTouchMove: true,
                        },
                        1040: {
                           slidesPerView: 3,
                        },
                     }}
                  >
                     {datas &&
                        datas.length > 0 &&
                        datas.map((e, index) => {
                           const isClassicBanner = Boolean(e.banner)
                           const itemId = e.id || e.encodeId
                           return (
                              <SwiperSlide key={e.banner || itemId || index}>
                                 <div className="gallery-item">
                                    {isClassicBanner ? (
                                       <div
                                          className="zm-card cursor-pointer"
                                          onClick={() => {
                                             if (e.type === 4 && itemId) {
                                                navigate(`/album/${itemId}`)
                                             }
                                          }}
                                       >
                                          <div className="zm-card-image">
                                             <LazyLoadImage height={"auto"} src={e.banner} alt={e.title || ""} />
                                          </div>
                                       </div>
                                    ) : (
                                       <div
                                          className="quickplay-banner"
                                          onClick={() => {
                                             if (itemId) {
                                                navigate(`/album/${itemId}`)
                                             }
                                          }}
                                       >
                                          <div
                                             className="quickplay-bg"
                                             style={{ backgroundImage: `url('${e.thumbnail || e.thumbnailM}')` }}
                                          />
                                          <div className="quickplay-overlay" />
                                          <div className="quickplay-thumb-wrap">
                                             <img
                                                className="quickplay-thumb"
                                                src={e.thumbnail || e.thumbnailM}
                                                alt={e.title || ""}
                                                loading="lazy"
                                             />
                                          </div>
                                          <div className="quickplay-info">
                                             {e.tag && <span className="quickplay-tag">{e.tag}</span>}
                                             <h3 className="quickplay-title">{e.title}</h3>
                                             {e.description && <p className="quickplay-desc">{e.description}</p>}
                                          </div>
                                       </div>
                                    )}
                                 </div>
                              </SwiperSlide>
                           )
                        })}

                     <>
                        <button ref={navigationPrevRef} type="button" className="slider_list-btn-left slick-prev slick-arrow">
                           <span className="material-icons-outlined">arrow_back_ios</span>
                        </button>

                        <button ref={navigationNextRef} type="button" className="slider_list-btn-right slick-next slick-arrow ">
                           <span className="material-icons-outlined">arrow_forward_ios</span>
                        </button>
                     </>

                     {(!datas || status === "loading") &&
                        Array(3)
                           .fill(0)
                           .map((e, index) => (
                              <SwiperSlide key={index}>
                                 <div className="gallery-item">
                                    <div className="zm-card cursor-pointer">
                                       <div className="zm-card-image">
                                          <LoadingSkeleton className="w-full h-[200px]" />
                                       </div>
                                    </div>
                                 </div>
                              </SwiperSlide>
                           ))}
                  </Swiper>
               </div>
            </div>
         </SlideStyle>
      )
   } catch (error) {
      console.log(error)
   }
})

export default memo(SliderHomePage)

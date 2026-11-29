import axios from "axios"
import React, { useEffect, useState } from "react"
import { useParams } from "react-router"
import { v4 as uuidv4 } from "uuid"
import { tmdAPI } from "../../config"
import scrollTop from "../../utils/scrollToTop"
import LoadingSvg from "../loading/LoadingSvg"
import MvItem from "../MVpage/MvItem"
import ItemArits from "../MyMusicPage/ItemArits"
import CarouselItem from "../Selection/CarouselItem"
import PlayListSelector from "../Selection/PlayListSelector"
import ItemChartList from "../TopChartPage/ItemChartList"
import OutstandingItems from "./OutstandingItems"

const SearchPageAll = () => {
   const { id } = useParams()

   const [datas, setData] = useState(null)
   const [loading, setLoading] = useState(true)

   const fetchData = async () => {
      try {
         setLoading(true)
         const res = await axios.get(tmdAPI.getSearchAllKeyApi(id))
         setData(res?.data?.data || {})
      } catch (err) {
         console.error("Search error:", err)
         setData({})
      } finally {
         setLoading(false)
      }
   }

   useEffect(() => {
      scrollTop()
      fetchData()
   }, [id])

   if (loading || !datas) return <LoadingSvg></LoadingSvg>

   let classGrid = "col l-4 m-4 c-8"

   const colSong1 = datas?.songs?.slice(0, 3)
   const colSong2 = datas?.songs?.slice(3, 6)
   const hasAnyResult =
      (datas?.songs?.length || 0) > 0 ||
      (datas?.artists?.length || 0) > 0 ||
      (datas?.playlists?.length || 0) > 0 ||
      (datas?.videos?.length || 0) > 0

   if (!hasAnyResult) {
      return (
         <div className="py-12 text-center text-[16px] opacity-80">
            Không tìm thấy kết quả phù hợp cho &ldquo;{id}&rdquo;
         </div>
      )
   }

   return (
      <div>
         {/* Nổi Bật */}
         {(datas?.artists?.[0] || datas?.playlists?.[0] || datas?.songs?.[0]) && (
            <PlayListSelector title={"Nổi bật"}>
               {datas?.artists?.[0] && (
                  <OutstandingItems type="Nghệ sĩ" classGrid={classGrid} data={datas?.artists?.[0]}></OutstandingItems>
               )}

               {datas?.playlists?.[0] && (
                  <OutstandingItems type="Playlist" classGrid={classGrid} data={datas?.playlists?.[0]}></OutstandingItems>
               )}

               {datas?.songs?.[0] && (
                  <OutstandingItems type="Bài Hát" classGrid={classGrid} data={datas?.songs?.[0]}></OutstandingItems>
               )}
            </PlayListSelector>
         )}

         {/* Song */}
         {datas?.songs?.length > 0 && (
            <PlayListSelector classAdd2="w-full" title={"Bài Hát"}>
               <div className="main_topchart w-full ">
                  <div className="container_zing-chart">
                     <div className="zing-chart_list !flex-row flex-wrap">
                        <div className="col l-6 m-6 c-12">
                           {colSong1 &&
                              colSong1.map((e) => (
                                 <ItemChartList isNotList isNoneRank isChildren item={e} key={e.encodeId}></ItemChartList>
                              ))}
                        </div>
                        <div className="col l-6 m-6 c-12">
                           {colSong2 &&
                              colSong2.map((e) => (
                                 <ItemChartList isNotList isNoneRank isChildren item={e} key={e.encodeId}></ItemChartList>
                              ))}
                        </div>
                     </div>
                  </div>
               </div>
            </PlayListSelector>
         )}

         {/* Album  */}
         {datas.playlists && (
            <PlayListSelector title={"Playlist/Album"}>
               {datas.playlists.map((e, index) => {
                  if (index > 4) return
                  let classGird = "col l-2-4 m-3 c-5"
                  if (index === 4) {
                     classGird = "col l-2-4 m-0 c-5"
                  }

                  return <CarouselItem key={e.encodeId} artis={true} desc={false} class1={classGird} item={e}></CarouselItem>
               })}
            </PlayListSelector>
         )}
         {datas.videos && (
            <PlayListSelector classAdd="artist-mv" title={"MV"}>
               {datas.videos.map((e, index) => {
                  if (index > 2) return

                  return <MvItem key={uuidv4()} data={e} isAritst></MvItem>
               })}
            </PlayListSelector>
         )}

         {/* Artist  */}
         {datas.artists && (
            <PlayListSelector title={"Nghệ Sĩ/OA"}>
               {datas.artists.map((e, index) => {
                  if (index > 4) return
                  let classGird = "col l-2-4 m-3 c-5"
                  if (index === 4) {
                     classGird = "col l-2-4 m-0 c-5"
                  }

                  return <ItemArits key={uuidv4()} classGird={classGird} data={e}></ItemArits>
               })}
            </PlayListSelector>
         )}
      </div>
   )
}

export default SearchPageAll

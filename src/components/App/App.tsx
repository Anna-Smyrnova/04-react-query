import { useEffect, useState } from 'react';
import css from "./App.module.css";
import toast, { Toaster } from 'react-hot-toast';
import type { Movie } from '../../types/movie';
import Loader from '../Loader/Loader';
import MovieGrid from '../MovieGrid/MovieGrid';
import SearchBar from '../SearchBar/SearchBar';
import { getMovies } from '../../services/movieService';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import MovieModal from '../MovieModal/MovieModal';
import ReactPaginateModule from "react-paginate";
import type { ReactPaginateProps } from "react-paginate";
import type { ComponentType } from "react";
import { keepPreviousData, useQuery } from '@tanstack/react-query';

type ModuleWithDefault<T> = { default: T };


const ReactPaginate = (
  ReactPaginateModule as unknown as ModuleWithDefault<ComponentType<ReactPaginateProps>>
).default;

export default function App() {
const [query, setQuery] = useState('');

const [currentPage, setCurrentPage] = useState(1);

const [selectMovie, setSelectMovie] = useState <Movie | null>(null);


const handleSelect = (result: Movie) => {
   setSelectMovie(result)}



const closeModal = () => {
      setSelectMovie(null)};

const {data, isSuccess, isLoading, isError} = useQuery (
   {
      queryKey: ['movie', query, currentPage],
      queryFn: ()=> getMovies(query, currentPage),
      enabled: query.trim().length>0,
      placeholderData: keepPreviousData,
   }
);

const handleSearch = (searchQuery: string) => {
   setQuery(searchQuery);
   setCurrentPage(1);
}

const totalPages = data?.total_pages ?? 0;


useEffect ( 
   () => {
     if (data && data.results.length === 0)
 {
 toast.error('No movies found for your request.'); 
   }
}, [data]);


return (

<div className={css.appContainer}>

<SearchBar onSubmit={handleSearch}/>
<Toaster position='top-center'/>
{isLoading && <Loader />}
{isError && <ErrorMessage />}

{data && data.results.length > 0 && (
<MovieGrid onSelect={handleSelect} movies={data?.results}/>
)}
{selectMovie && <MovieModal movie={selectMovie} onClose={closeModal}/>}


{isSuccess && totalPages > 1 && (
   <ReactPaginate
pageCount={totalPages}
pageRangeDisplayed={5}
marginPagesDisplayed={1}
onPageChange={({ selected }) => setCurrentPage(selected + 1)}
forcePage={currentPage - 1}
containerClassName={css.pagination}
activeClassName={css.active}
nextLabel="→"
previousLabel="←"
/>
)
}
</div>
);
}

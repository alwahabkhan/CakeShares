import { AuthContext } from '@/context/authContext';
import { SearchContext } from '@/context/SearchContext';
import { useCategories, } from '@/services/categoryService';
import productService from '@/services/productService';
import { byIso } from 'country-code-lookup';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useContextHook } from 'use-context-hook';
import Banner from '../components/atoms/banner';
import Categories from '../components/atoms/categories';
import CategoriesBar from '../components/atoms/categoriesbar';

const Home = () => {
  const [Tab, setTab] = useState(0);
  const { setCountries } = useContextHook(SearchContext, v => ({
    setCountries: v.setCountries,
  }));
  const { user } = useContextHook(AuthContext, v => ({
    user: v.user,
  }));
  const [searchQuery, setSearchQuery] = useState({
    page: 1,
    pageSize: 12,
    category: '',
  });
  const { categories_data, categories_loading } = useCategories({ getAll: true });

  const { products_data, products_loading } = productService.GetProducts(searchQuery, user);


  useEffect(() => {
    setCountries([
      { label: 'All', value: '' },
      ...(products_data?.countries?.map(ele => ({ label: byIso(ele)?.country, value: ele })) || []),
    ]);
  }, [products_data]);

  return (
    <>
      <Head>
        <title>CAKESHARES</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <Banner setTab={setTab} categories_data={categories_data} setSearchQuery={setSearchQuery} />
      <CategoriesBar
        setSearchQuery={setSearchQuery}
        priceRange={products_data.priceRange}
        categories_data={categories_data}
        categories_loading={categories_loading}
        Tab={Tab}
        setTab={setTab}
      />
      <Categories
        title={`Popular Investments ${searchQuery?.category
          ? `(${categories_data?.categories?.find(ele => ele?._id === searchQuery?.category)?.name})`
          : ''
          }`}
        data={products_data?.popularProducts}
        hasNextPage={products_data.popularProductsHasNextPage}
        loading={products_loading}
        priceRange={products_data?.priceRange}
        countries={products_data?.countries}
      />
      <Categories
        title={`Advertised Investments ${searchQuery?.category
          ? `(${categories_data?.categories?.find(ele => ele?._id === searchQuery?.category)?.name})`
          : ''
          }`}
        data={products_data?.advertisedProducts}
        hasNextPage={products_data.advertisedProductsHasNextPage}
        loading={products_loading}
        priceRange={products_data?.priceRange}
        countries={products_data?.countries}
      />
    </>
  );
};

export default Home;

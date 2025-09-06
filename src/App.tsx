import React, { useEffect, useRef, useState } from "react";

export interface Category {
  id: number;
  name: string;
  image: string;
}

export interface IProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: Category;
  images: string[];
}

const App = () => {
  const [productsData, setProductsData] = useState<IProduct[]>([]);
  const [page, setPage] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const ContainerRef = useRef(null);

  const getProductsData = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.escuelajs.co/api/v1/products?offset=${page}&limit=5`
      );
      const result: IProduct[] = await response.json();

      console.log("REST API response 👉", result);

      // result is already an array
      setProductsData((oldData) => [...oldData, ...result]);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const Observer = new IntersectionObserver(
      (entries) => {
        console.log(entries);
        if (entries[0].isIntersecting && !loading) {
          setPage((page) => page + 1);
        }
      },
      {
        threshold: 0.9,
      }
    );
    ContainerRef?.current && Observer.observe(ContainerRef?.current);

    return () => {
      ContainerRef?.current && Observer.unobserve(ContainerRef?.current);
    };
  }, []);

  useEffect(() => {
    getProductsData();
  }, [page]);

  return (
    <div className="m-2 flex flex-col gap-4 relative">
      <h1 className="font-bold text-lg sticky top-0 left-0 bg-white">
        Product listing (REST) {productsData?.length}
      </h1>

      <ul className="grid grid-cols-2 gap-4">
        {productsData.map((product: IProduct) => (
          <li
            key={product.id}
            className="flex flex-col gap-2 border rounded-md p-2 text-sm"
          >
            <img
              src={product.images?.[0]}
              alt={product.title}
              width={150}
              height={150}
              className="object-cover rounded-md"
            />
            <span className="text-xs font-semibold line-clamp-1">
              {product.title}
            </span>
            <span className="text-xs text-gray-600">${product.price}</span>
          </li>
        ))}
      </ul>
      {<div ref={ContainerRef}></div>}
      {loading && <p className="text-center w-fit mx-auto">Loading...</p>}
      {productsData?.length > 0 && (
        <button
          className="w-fit p-2 bg-orange-500 rounded-md text-white mx-auto"
          onClick={() => {
            setPage((page) => page + 1);
          }}
        >
          Load more
        </button>
      )}
    </div>
  );
};

export default App;

'use client';

import { useState, useMemo, useCallback } from 'react';
import itemsData from '@/data/items.json';

interface Item {
	name: string;
	category: string;
	price: number;
	inStock: boolean;
}

type SortOrder = 'asc' | 'desc' | 'none';

export default function ItemFilter() {
	const [searchTerm, setSearchTerm] = useState('');
	const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
	const [minPrice, setMinPrice] = useState('');
	const [maxPrice, setMaxPrice] = useState('');
	const [inStockOnly, setInStockOnly] = useState(false);
	const [sortOrder, setSortOrder] = useState<SortOrder>('none');
	const [currentPage, setCurrentPage] = useState(1);
	const itemsPerPage = 50;

	const items: Item[] = itemsData;

	const categories = useMemo(() => {
		const uniqueCategories = Array.from(
			new Set(items.map((item) => item.category))
		);
		return uniqueCategories.sort();
	}, [items]);

	const filteredItems = useMemo(() => {
		const filtered = items.filter((item) => {
			const matchesSearch = item.name
				.toLowerCase()
				.includes(searchTerm.toLowerCase());
			const matchesCategory =
				selectedCategories.length === 0 ||
				selectedCategories.includes(item.category);
			const matchesMinPrice = !minPrice || item.price >= Number(minPrice);
			const matchesMaxPrice = !maxPrice || item.price <= Number(maxPrice);
			const matchesStock = !inStockOnly || item.inStock;

			return (
				matchesSearch &&
				matchesCategory &&
				matchesMinPrice &&
				matchesMaxPrice &&
				matchesStock
			);
		});

		if (sortOrder !== 'none') {
			filtered.sort((a, b) => {
				return sortOrder === 'asc'
					? a.price - b.price
					: b.price - a.price;
			});
		}

		return filtered;
	}, [
		items,
		searchTerm,
		selectedCategories,
		minPrice,
		maxPrice,
		inStockOnly,
		sortOrder,
	]);

	const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
	const paginatedItems = filteredItems.slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage
	);

	const handleCategoryChange = useCallback((category: string) => {
		setSelectedCategories((prev) =>
			prev.includes(category)
				? prev.filter((c) => c !== category)
				: [...prev, category]
		);
	}, []);

	const clearFilters = useCallback(() => {
		setSearchTerm('');
		setSelectedCategories([]);
		setMinPrice('');
		setMaxPrice('');
		setInStockOnly(false);
		setSortOrder('none');
		setCurrentPage(1);
	}, []);

	return (
		<div className='min-h-screen bg-gray-900 p-4'>
			<div className='max-w-7xl mx-auto'>
				<div className='bg-gray-800 rounded-xl shadow-sm border border-gray-700 mb-6 p-6'>
					<h1 className='text-2xl font-bold text-white mb-6'>
						商品篩選系統
					</h1>

					<div className='grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6'>
						<div>
							<label className='block text-sm font-medium text-gray-300 mb-2'>
								搜尋商品
							</label>
							<input
								type='text'
								placeholder='輸入商品名稱...'
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className='w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400'
							/>
						</div>

						<div>
							<label className='block text-sm font-medium text-gray-300 mb-2'>
								價格範圍
							</label>
							<div className='flex gap-2'>
								<input
									type='number'
									placeholder='最低'
									value={minPrice}
									onChange={(e) =>
										setMinPrice(e.target.value)
									}
									className='w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400'
								/>
								<input
									type='number'
									placeholder='最高'
									value={maxPrice}
									onChange={(e) =>
										setMaxPrice(e.target.value)
									}
									className='w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400'
								/>
							</div>
						</div>

						<div>
							<label className='block text-sm font-medium text-gray-300 mb-2'>
								排序
							</label>
							<select
								value={sortOrder}
								onChange={(e) =>
									setSortOrder(e.target.value as SortOrder)
								}
								className='w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
							>
								<option value='none'>不排序</option>
								<option value='asc'>價格由低到高</option>
								<option value='desc'>價格由高到低</option>
							</select>
						</div>

						<div className='flex items-end'>
							<label className='flex items-center'>
								<input
									type='checkbox'
									checked={inStockOnly}
									onChange={(e) =>
										setInStockOnly(e.target.checked)
									}
									className='w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500'
								/>
								<span className='ml-2 text-sm font-medium text-gray-300'>
									僅顯示有庫存
								</span>
							</label>
						</div>
					</div>

					<div className='mb-6'>
						<label className='block text-sm font-medium text-gray-300 mb-3'>
							類別篩選
						</label>
						<div className='flex flex-wrap gap-2'>
							{categories.map((category) => (
								<button
									key={category}
									onClick={() =>
										handleCategoryChange(category)
									}
									className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
										selectedCategories.includes(category)
											? 'bg-blue-600 text-white'
											: 'bg-gray-700 text-gray-300 hover:bg-gray-600'
									}`}
								>
									{category}
								</button>
							))}
						</div>
					</div>

					<div className='flex justify-between items-center'>
						<div className='text-sm text-gray-400'>
							找到 {filteredItems.length} 件商品 (第 {currentPage}{' '}
							頁，共 {totalPages} 頁)
						</div>
						<button
							onClick={clearFilters}
							className='px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors'
						>
							清除篩選
						</button>
					</div>
				</div>

				<div className='hidden md:block bg-gray-800 rounded-xl shadow-sm border border-gray-700 overflow-hidden'>
					<table className='w-full'>
						<thead className='bg-gray-700'>
							<tr>
								<th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>
									商品名稱
								</th>
								<th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>
									類別
								</th>
								<th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>
									價格
								</th>
								<th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>
									庫存狀態
								</th>
							</tr>
						</thead>
						<tbody className='bg-gray-800 divide-y divide-gray-700'>
							{paginatedItems.map((item, index) => (
								<tr
									key={`${item.name}-${index}`}
									className='hover:bg-gray-700'
								>
									<td className='px-6 py-4 whitespace-nowrap text-sm font-medium text-white'>
										{item.name}
									</td>
									<td className='px-6 py-4 whitespace-nowrap'>
										<span className='inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-600 text-blue-100'>
											{item.category}
										</span>
									</td>
									<td className='px-6 py-4 whitespace-nowrap text-sm text-gray-300'>
										${item.price}
									</td>
									<td className='px-6 py-4 whitespace-nowrap'>
										<span
											className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
												item.inStock
													? 'bg-green-600 text-green-100'
													: 'bg-red-600 text-red-100'
											}`}
										>
											{item.inStock ? '有庫存' : '缺貨'}
										</span>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<div className='md:hidden grid grid-cols-1 sm:grid-cols-2 gap-4'>
					{paginatedItems.map((item, index) => (
						<div
							key={`${item.name}-${index}`}
							className='bg-gray-800 rounded-xl shadow-sm border border-gray-700 p-4'
						>
							<h3 className='font-semibold text-white mb-2'>
								{item.name}
							</h3>
							<div className='space-y-2 text-sm'>
								<div className='flex justify-between'>
									<span className='text-gray-400'>類別:</span>
									<span className='px-2 py-1 text-xs bg-blue-600 text-blue-100 rounded-full'>
										{item.category}
									</span>
								</div>
								<div className='flex justify-between'>
									<span className='text-gray-400'>價格:</span>
									<span className='font-medium text-gray-300'>
										${item.price}
									</span>
								</div>
								<div className='flex justify-between'>
									<span className='text-gray-400'>庫存:</span>
									<span
										className={`px-2 py-1 text-xs rounded-full ${
											item.inStock
												? 'bg-green-600 text-green-100'
												: 'bg-red-600 text-red-100'
										}`}
									>
										{item.inStock ? '有庫存' : '缺貨'}
									</span>
								</div>
							</div>
						</div>
					))}
				</div>

				{totalPages > 1 && (
					<div className='mt-6 flex justify-center'>
						<div className='flex items-center space-x-2'>
							<button
								onClick={() =>
									setCurrentPage((prev) =>
										Math.max(1, prev - 1)
									)
								}
								disabled={currentPage === 1}
								className='px-3 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-600 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'
							>
								上一頁
							</button>

							{Array.from(
								{ length: Math.min(5, totalPages) },
								(_, i) => {
									const pageNum =
										Math.max(
											1,
											Math.min(
												totalPages - 4,
												currentPage - 2
											)
										) + i;
									if (pageNum > totalPages) return null;
									return (
										<button
											key={pageNum}
											onClick={() =>
												setCurrentPage(pageNum)
											}
											className={`px-3 py-2 text-sm font-medium rounded-lg ${
												pageNum === currentPage
													? 'bg-blue-600 text-white'
													: 'text-gray-300 bg-gray-800 border border-gray-600 hover:bg-gray-700'
											}`}
										>
											{pageNum}
										</button>
									);
								}
							)}

							<button
								onClick={() =>
									setCurrentPage((prev) =>
										Math.min(totalPages, prev + 1)
									)
								}
								disabled={currentPage === totalPages}
								className='px-3 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-600 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'
							>
								下一頁
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

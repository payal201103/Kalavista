'use client';

import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPageNumbers } from '@/lib/shopify/paginationManager';

interface PaginationControlsProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    maxVisiblePages?: number;
    showFirstLast?: boolean;
    className?: string;
}

export default function PaginationControls({
    currentPage,
    totalPages,
    onPageChange,
    maxVisiblePages = 5,
    showFirstLast = false,
    className = '',
}: PaginationControlsProps) {
    if (totalPages <= 1) return null;

    const pageNumbers = getPageNumbers(currentPage, totalPages, maxVisiblePages);

    const handleGoToFirst = () => onPageChange(1);
    const handleGoToPrevious = () => onPageChange(Math.max(1, currentPage - 1));
    const handleGoToNext = () => onPageChange(Math.min(totalPages, currentPage + 1));
    const handleGoToLast = () => onPageChange(totalPages);

    return (
        <div className={`flex justify-center items-center gap-2 flex-wrap ${className}`}>
            {/* First Button */}
            {showFirstLast && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGoToFirst}
                    disabled={currentPage === 1}
                    className="rounded-full"
                    aria-label="Go to first page"
                >
                    First
                </Button>
            )}

            {/* Previous Button */}
            <Button
                variant="outline"
                size="icon"
                onClick={handleGoToPrevious}
                disabled={currentPage === 1}
                className="rounded-full"
                aria-label="Previous page"
            >
                <ChevronLeft className="h-4 w-4" />
            </Button>

            {/* Page Numbers */}
            {pageNumbers.map((page, index) =>
                page === '...' ? (
                    <span
                        key={`ellipsis-${index}`}
                        className="px-2 text-muted-foreground"
                        aria-hidden="true"
                    >
                        ...
                    </span>
                ) : (
                    <Button
                        key={page}
                        variant={currentPage === page ? 'default' : 'outline'}
                        onClick={() => onPageChange(page as number)}
                        className={`rounded-full min-w-[40px] ${currentPage === page
                                ? 'bg-[#323232] text-white hover:bg-[#323232]/90'
                                : ''
                            }`}
                        aria-label={`Go to page ${page}`}
                        aria-current={currentPage === page ? 'page' : undefined}
                    >
                        {page}
                    </Button>
                )
            )}

            {/* Next Button */}
            <Button
                variant="outline"
                size="icon"
                onClick={handleGoToNext}
                disabled={currentPage === totalPages}
                className="rounded-full"
                aria-label="Next page"
            >
                <ChevronRight className="h-4 w-4" />
            </Button>

            {/* Last Button */}
            {showFirstLast && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGoToLast}
                    disabled={currentPage === totalPages}
                    className="rounded-full"
                    aria-label="Go to last page"
                >
                    Last
                </Button>
            )}
        </div>
    );
}

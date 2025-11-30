import React, { useRef } from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({ searchValue, setSearchValue }) => {
    const inputRef = useRef(null);

    const handleSearchClick = () => {
        if (inputRef.current) {
            setSearchValue(inputRef.current.value);
            inputRef.current.blur();
        }
    };

    const handleInputKeyDown = (e) => {
        if (e.key === 'Enter') {
            setSearchValue(e.target.value);
            e.target.blur();
        }
    };

    return (
        <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: 600,
            margin: '0 auto 40px auto'
        }}>
            <input
                ref={inputRef}
                type="text"
                className="glass-input"
                placeholder="Search for movies..."
                value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                onKeyDown={handleInputKeyDown}
                style={{
                    paddingLeft: '50px',
                    fontSize: '18px',
                    height: '56px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(0, 0, 0, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                }}
            />
            <button
                type="button"
                aria-label="Search"
                onClick={handleSearchClick}
                style={{
                    position: 'absolute',
                    left: 16,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center'
                }}
            >
                <Search size={24} />
            </button>
        </div>
    );
};

export default SearchBar;

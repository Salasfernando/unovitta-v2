import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import type { BreadcrumbItem } from '../../utils/breadcrumbs';

const Nav = styled.nav<{ $tone: 'light' | 'dark' }>`
  margin-bottom: 1.25rem;
  font-size: 0.875rem;
  color: ${({ $tone }) => ($tone === 'light' ? 'rgba(255, 255, 255, 0.82)' : 'var(--color-gray-600)')};

  ol {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li + li::before {
    content: '/';
    margin-right: 0.35rem;
    opacity: 0.6;
  }

  a {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }

  a:hover {
    color: ${({ $tone }) => ($tone === 'light' ? 'var(--color-white)' : 'var(--color-primary)')};
  }

  [aria-current='page'] {
    font-weight: 600;
  }
`;

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  tone?: 'light' | 'dark';
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, tone = 'dark' }) => (
  <Nav aria-label="Trilha de navegação" $tone={tone}>
    <ol>
      {items.map((item, index) => (
        <li key={item.path}>
          {index === items.length - 1
            ? <span aria-current="page">{item.name}</span>
            : <Link to={item.path}>{item.name}</Link>}
        </li>
      ))}
    </ol>
  </Nav>
);

export default Breadcrumbs;

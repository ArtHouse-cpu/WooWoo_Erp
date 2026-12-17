import {api} from './axios';
import {resolveSpaceImageUrl} from './space.service';

export type CustomerService = {
  _id: string;
  name: string;
  category: string;
  subCategory: string;
  description: string;
  imageUrl: string | null;
  images: string[];
};

type RawCustomerService = {
  _id: string;
  name?: string;
  category?: string;
  subCategory?: string;
  description?: string;
  imageUrl?: string | null;
  images?: string[] | null;
};

type ServiceListResponse = {
  success: boolean;
  services?: RawCustomerService[];
};

function mapCustomerService(row: RawCustomerService): CustomerService | null {
  const name = String(row.name || '').trim();
  if (!name) return null;
  const images = (Array.isArray(row.images) ? row.images : [])
    .map(url => resolveSpaceImageUrl(url))
    .filter((url): url is string => Boolean(url));
  return {
    _id: String(row._id),
    name,
    category: String(row.category || '').trim(),
    subCategory: String(row.subCategory || '').trim(),
    description: String(row.description || '').trim(),
    imageUrl: resolveSpaceImageUrl(row.imageUrl) || images[0] || null,
    images,
  };
}

export async function fetchCustomerServices(
  search = '',
  signal?: AbortSignal,
): Promise<CustomerService[]> {
  const {data} = await api.get<ServiceListResponse>('/services', {
    params: {search},
    signal,
  });
  const rows = Array.isArray(data?.services) ? data.services : [];
  return rows
    .map(mapCustomerService)
    .filter((row): row is CustomerService => Boolean(row));
}

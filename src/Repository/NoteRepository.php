<?php

namespace App\Repository;

use App\Entity\Note;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

final class NoteRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Note::class);
    }

    public function searchForUser(User $user, string $q = '', string $status = '', string $category = ''): array
    {
        $qb = $this->createQueryBuilder('n')
            ->andWhere('n.user = :user')
            ->setParameter('user', $user)
            ->orderBy('n.updatedAt', 'DESC');

        if ($q !== '') {
            $qb->andWhere('n.title LIKE :q OR n.content LIKE :q')
            ->setParameter('q', '%'.$q.'%');
        }

        if ($status !== '') {
            $qb->andWhere('n.status = :status')
            ->setParameter('status', $status);
        }

        if ($category !== '') {
            $qb->andWhere('n.category = :category')
            ->setParameter('category', $category);
        }

        return $qb->getQuery()->getResult();
    }

    /** @return string[] */
    public function distinctCategoriesForUser(User $user): array
    {
        $rows = $this->createQueryBuilder('n')
            ->select('DISTINCT n.category AS category')
            ->andWhere('n.user = :user')
            ->setParameter('user', $user)
            ->orderBy('n.category', 'ASC')
            ->getQuery()
            ->getArrayResult();

        return array_values(array_filter(array_map(fn($r) => $r['category'] ?? null, $rows)));
    }
}
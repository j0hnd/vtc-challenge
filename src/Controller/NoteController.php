<?php

namespace App\Controller;

use App\Entity\Note;
use App\Entity\User;
use App\Repository\NoteRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api')]
final class NoteController extends AbstractController
{
    #[Route('/notes', name: 'notes_list', methods: ['GET'])]
    #[IsGranted('ROLE_USER')]
    public function list(NoteRepository $repo): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        // 🔒 HARD GUARANTEE
        if (!$user instanceof User) {
            return $this->json(['error' => 'Unauthorized'], 401);
        }

        // ✅ THIS IS THE LINE YOU ASKED ABOUT
        $notes = $repo->findBy(
            ['user' => $user],          // MUST match entity field
            ['id' => 'DESC']
        );

        return $this->json([
            'notes' => array_map(
                static fn (Note $n) => [
                    'id'        => $n->getId(),
                    'title'     => $n->getTitle(),
                    'content'   => $n->getContent(),
                    'category'  => $n->getCategory(),
                    'status'    => $n->getStatus(),
                    'updatedAt' => $n->getUpdatedAt()?->format(DATE_ATOM),
                ],
                $notes
            ),
        ]);
    }

    #[Route('/notes', name: 'notes_create', methods: ['POST'])]
    #[IsGranted('ROLE_USER')]
    public function create(Request $request, EntityManagerInterface $em): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        if (!$user instanceof User) {
            return $this->json(['error' => 'Unauthorized'], 401);
        }

        $payload = json_decode($request->getContent(), true) ?? [];

        $title    = trim((string) ($payload['title'] ?? ''));
        $content  = trim((string) ($payload['content'] ?? ''));
        $category = trim((string) ($payload['category'] ?? ''));
        $status   = (string) ($payload['status'] ?? Note::STATUS_NEW);

        if ($title === '' || $content === '' || $category === '') {
            return $this->json(['error' => 'title/content/category required'], 422);
        }

        if (!in_array($status, Note::STATUSES, true)) {
            return $this->json(['error' => 'invalid status'], 422);
        }

        $note = new Note();
        $note->setUser($user);
        $note->setTitle($title);
        $note->setContent($content);
        $note->setCategory($category);
        $note->setStatus($status);

        $em->persist($note);
        $em->flush();

        return $this->json([
            'ok' => true,
            'id' => $note->getId(),
        ], 201);
    }
}